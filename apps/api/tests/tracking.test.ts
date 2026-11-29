import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { addDaysIso, todayIso } from '@fitplan/shared';
import { prisma } from '../src/lib/prisma';
import { app, registerUser } from './helpers';

// Plan mínimo: lunes = pesas (1 ejercicio) + caminata; domingo = descanso.
// Empieza el lunes de la semana actual (como el seed).
async function createPlan(userId: string) {
  const today = todayIso();
  const weekday = ((new Date(`${today}T00:00:00Z`).getUTCDay() + 6) % 7) + 1;
  const monday = addDaysIso(today, -(weekday - 1));

  const plan = await prisma.plan.create({
    data: {
      userId,
      name: 'Plan test',
      startDate: new Date(`${monday}T00:00:00Z`),
      weeks: 12,
      mesocycles: {
        create: [
          {
            order: 1,
            name: 'Arranque',
            startWeek: 1,
            endWeek: 4,
            nutritionTargets: {
              create: [
                { dayType: 'WEIGHTS', calories: 2300, proteinG: 170, carbsG: 240, fatG: 70 },
                { dayType: 'REST', calories: 2000, proteinG: 170, carbsG: 170, fatG: 70 },
                { dayType: 'REFEED', calories: 2600, proteinG: 160, carbsG: 320, fatG: 65 },
              ],
            },
          },
          { order: 2, name: 'Quema', startWeek: 5, endWeek: 8 },
        ],
      },
    },
    include: { mesocycles: { orderBy: { order: 'asc' } } },
  });

  const day = await prisma.workoutDay.create({
    data: { planId: plan.id, weekday: 1, title: 'Pecho', dayType: 'WEIGHTS' },
  });
  const walk = await prisma.block.create({
    data: { workoutDayId: day.id, order: 1, type: 'WALK', durationMin: 10, speedKmh: 5.5 },
  });
  const weights = await prisma.block.create({ data: { workoutDayId: day.id, order: 2, type: 'WEIGHTS' } });
  const exercise = await prisma.exercise.create({
    data: {
      blockId: weights.id,
      order: 1,
      name: 'Press de banca',
      prescriptions: {
        create: [
          { mesocycleId: plan.mesocycles[0]!.id, sets: 3, reps: '12' },
          { mesocycleId: plan.mesocycles[1]!.id, sets: 4, reps: '10-12' },
        ],
      },
    },
  });
  await prisma.workoutDay.create({ data: { planId: plan.id, weekday: 7, title: 'Descanso', dayType: 'REST' } });

  return { plan, monday, walk, weights, exercise };
}

let token: string;
let userId: string;
const auth = () => ({ Authorization: `Bearer ${token}` });

beforeEach(async () => {
  const res = await registerUser();
  token = res.accessToken;
  userId = res.user.id;
});

describe('Plan', () => {
  it('exige autenticación', async () => {
    await request(app).get('/api/v1/plan').expect(401);
  });

  it('responde 404 si no hay plan, y el día igual funciona', async () => {
    await request(app).get('/api/v1/plan').set(auth()).expect(404);
    const res = await request(app).get('/api/v1/plan/days/2026-01-05').set(auth()).expect(200);
    expect(res.body).toMatchObject({ plan: null, week: null, workoutDay: null, dayType: 'REST' });
  });

  it('calcula semana, mesociclo y series del día', async () => {
    const { monday } = await createPlan(userId);

    const week1 = await request(app).get(`/api/v1/plan/days/${monday}`).set(auth()).expect(200);
    expect(week1.body).toMatchObject({ week: 1, weekday: 1, dayType: 'WEIGHTS' });
    expect(week1.body.mesocycle.name).toBe('Arranque');
    expect(week1.body.nutritionTarget.calories).toBe(2300);
    expect(week1.body.workoutDay.blocks[1].exercises[0]).toMatchObject({ sets: 3, reps: '12' });

    const week5 = await request(app).get(`/api/v1/plan/days/${addDaysIso(monday, 28)}`).set(auth()).expect(200);
    expect(week5.body.week).toBe(5);
    expect(week5.body.workoutDay.blocks[1].exercises[0]).toMatchObject({ sets: 4, reps: '10-12' });

    const before = await request(app).get(`/api/v1/plan/days/${addDaysIso(monday, -7)}`).set(auth()).expect(200);
    expect(before.body.week).toBeNull();
    expect(before.body.workoutDay.blocks[1].exercises[0].sets).toBeNull();
  });

  it('crea el plan de 12 semanas a quien no tiene, y 409 si ya tiene', async () => {
    const res = await request(app).post('/api/v1/plan').set(auth()).expect(201);
    expect(res.body.plan).toMatchObject({ name: 'Plan 12 semanas', weeks: 12 });
    expect(res.body.currentWeek).toBe(1);
    expect(res.body.mesocycles.map((m: { name: string }) => m.name)).toEqual(['Arranque', 'Quema', 'Definición']);
    expect(res.body.days).toHaveLength(7);

    const supplements = await request(app).get('/api/v1/supplements').set(auth()).expect(200);
    expect(supplements.body).toHaveLength(4);

    await request(app).post('/api/v1/plan').set(auth()).expect(409);
  });

  it('valida la fecha', async () => {
    const res = await request(app).get('/api/v1/plan/days/2026-02-30').set(auth()).expect(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('devuelve el plan completo con la progresión', async () => {
    await createPlan(userId);
    const res = await request(app).get('/api/v1/plan').set(auth()).expect(200);
    expect(res.body.currentWeek).toBe(1);
    expect(res.body.days).toHaveLength(2);
    expect(res.body.days[0].blocks[1].exercises[0].prescriptions).toEqual([
      { mesocycleOrder: 1, sets: 3, reps: '12' },
      { mesocycleOrder: 2, sets: 4, reps: '10-12' },
    ]);
  });
});

describe('Entrenos', () => {
  it('guarda series, sugiere la última vez y arma el historial', async () => {
    const { monday, exercise, walk } = await createPlan(userId);
    const nextMonday = addDaysIso(monday, 7);

    await request(app)
      .put(`/api/v1/workouts/${monday}/sets`)
      .set(auth())
      .send({ exerciseId: exercise.id, setNumber: 1, weightKg: 60, reps: 12 })
      .expect(200);
    // Actualizar la misma serie no duplica
    const updated = await request(app)
      .put(`/api/v1/workouts/${monday}/sets`)
      .set(auth())
      .send({ exerciseId: exercise.id, setNumber: 1, weightKg: 62.5, reps: 10 })
      .expect(200);
    expect(updated.body).toMatchObject({ weightKg: 62.5, reps: 10, done: true });

    await request(app).put(`/api/v1/workouts/${monday}/blocks/${walk.id}`).set(auth()).send({ done: true }).expect(200);
    await request(app).put(`/api/v1/workouts/${monday}/complete`).set(auth()).send({ completed: true }).expect(200);

    const day = await request(app).get(`/api/v1/workouts/${monday}`).set(auth()).expect(200);
    expect(day.body.sets).toHaveLength(1);
    expect(day.body.doneBlockIds).toEqual([walk.id]);
    expect(day.body.session.completedAt).toEqual(expect.any(String));

    const next = await request(app).get(`/api/v1/workouts/${nextMonday}`).set(auth()).expect(200);
    expect(next.body.previous[exercise.id]).toEqual({
      date: monday,
      sets: [{ setNumber: 1, weightKg: 62.5, reps: 10, done: true }],
    });

    const history = await request(app).get('/api/v1/workouts').set(auth()).expect(200);
    expect(history.body).toEqual([
      expect.objectContaining({ date: monday, title: 'Pecho', setsDone: 1, volumeKg: 625, blocksDone: 1 }),
    ]);
  });

  it('no permite registrar ejercicios de otro usuario', async () => {
    const other = await registerUser({ email: 'otro@example.com' });
    const { monday, exercise } = await createPlan(other.user.id);
    await request(app)
      .put(`/api/v1/workouts/${monday}/sets`)
      .set(auth())
      .send({ exerciseId: exercise.id, setNumber: 1, weightKg: 60, reps: 12 })
      .expect(404);
  });

  it('rechaza marcar un bloque de pesas como hecho', async () => {
    const { monday, weights } = await createPlan(userId);
    await request(app).put(`/api/v1/workouts/${monday}/blocks/${weights.id}`).set(auth()).send({ done: true }).expect(400);
  });

  it('valida el cuerpo de la serie', async () => {
    const res = await request(app)
      .put('/api/v1/workouts/2026-01-05/sets')
      .set(auth())
      .send({ exerciseId: 'no-uuid', setNumber: 0, weightKg: -1 })
      .expect(400);
    const fields = res.body.error.details.map((d: { field: string }) => d.field);
    expect(fields).toEqual(expect.arrayContaining(['exerciseId', 'setNumber', 'weightKg']));
  });
});

describe('Nutrición y suplementos', () => {
  it('suma comidas, cambia el tipo de día y marca suplementos', async () => {
    const { monday } = await createPlan(userId);

    await request(app)
      .post(`/api/v1/nutrition/${monday}/entries`)
      .set(auth())
      .send({ name: 'Avena', calories: 400, proteinG: 15, carbsG: 70, fatG: 8 })
      .expect(201);
    const second = await request(app)
      .post(`/api/v1/nutrition/${monday}/entries`)
      .set(auth())
      .send({ name: 'Pollo', calories: 300, proteinG: 50 })
      .expect(201);

    const supplement = await request(app)
      .post('/api/v1/supplements')
      .set(auth())
      .send({ name: 'Creatina', dose: '5 g', timeOfDay: '07:00' })
      .expect(201);
    await request(app)
      .put(`/api/v1/supplements/${supplement.body.id}/taken/${monday}`)
      .set(auth())
      .send({ taken: true })
      .expect(200);

    let day = await request(app).get(`/api/v1/nutrition/${monday}`).set(auth()).expect(200);
    expect(day.body).toMatchObject({
      dayType: 'WEIGHTS',
      target: { calories: 2300 },
      totals: { calories: 700, proteinG: 65, carbsG: 70, fatG: 8 },
    });
    expect(day.body.supplements).toEqual([expect.objectContaining({ name: 'Creatina', taken: true })]);

    day = await request(app).put(`/api/v1/nutrition/${monday}/day-type`).set(auth()).send({ dayType: 'REFEED' }).expect(200);
    expect(day.body).toMatchObject({ dayType: 'REFEED', dayTypeOverridden: true, target: { calories: 2600 } });

    day = await request(app).put(`/api/v1/nutrition/${monday}/day-type`).set(auth()).send({ dayType: null }).expect(200);
    expect(day.body).toMatchObject({ dayType: 'WEIGHTS', dayTypeOverridden: false });

    await request(app).delete(`/api/v1/nutrition/entries/${second.body.id}`).set(auth()).expect(204);
    day = await request(app).get(`/api/v1/nutrition/${monday}`).set(auth()).expect(200);
    expect(day.body.totals.calories).toBe(400);

    // Suplemento pausado: no aparece en el día
    await request(app).patch(`/api/v1/supplements/${supplement.body.id}`).set(auth()).send({ isActive: false }).expect(200);
    day = await request(app).get(`/api/v1/nutrition/${monday}`).set(auth()).expect(200);
    expect(day.body.supplements).toEqual([]);
  });

  it('no deja borrar comidas ni suplementos de otro usuario', async () => {
    const other = await registerUser({ email: 'otro@example.com' });
    const entry = await request(app)
      .post('/api/v1/nutrition/2026-01-05/entries')
      .set({ Authorization: `Bearer ${other.accessToken}` })
      .send({ name: 'Pan', calories: 200 })
      .expect(201);
    const supplement = await request(app)
      .post('/api/v1/supplements')
      .set({ Authorization: `Bearer ${other.accessToken}` })
      .send({ name: 'Omega 3', dose: '1 cápsula', timeOfDay: '13:00' })
      .expect(201);

    await request(app).delete(`/api/v1/nutrition/entries/${entry.body.id}`).set(auth()).expect(404);
    await request(app).delete(`/api/v1/supplements/${supplement.body.id}`).set(auth()).expect(404);
  });

  it('valida la hora del suplemento', async () => {
    const res = await request(app)
      .post('/api/v1/supplements')
      .set(auth())
      .send({ name: 'X', dose: '1', timeOfDay: '25:00' })
      .expect(400);
    expect(res.body.error.details[0].field).toBe('timeOfDay');
  });
});

describe('Progreso', () => {
  it('guarda medidas, las actualiza y calcula el cambio de peso', async () => {
    await request(app).put('/api/v1/progress/2026-01-05').set(auth()).send({ weightKg: 85, waistCm: 95 }).expect(200);
    await request(app).put('/api/v1/progress/2026-01-12').set(auth()).send({ weightKg: 84.2 }).expect(200);
    // Reemplaza el registro del mismo día
    await request(app).put('/api/v1/progress/2026-01-12').set(auth()).send({ weightKg: 83.6 }).expect(200);

    const res = await request(app).get('/api/v1/progress').set(auth()).expect(200);
    expect(res.body.measurements).toHaveLength(2);
    expect(res.body.measurements[0]).toMatchObject({ date: '2026-01-05', weightKg: 85, waistCm: 95 });
    expect(res.body.summary).toEqual({ startWeightKg: 85, currentWeightKg: 83.6, changeKg: -1.4 });

    await request(app).delete('/api/v1/progress/2026-01-12').set(auth()).expect(204);
    await request(app).delete('/api/v1/progress/2026-01-12').set(auth()).expect(404);
  });

  it('exige al menos una medida y valida rangos', async () => {
    await request(app).put('/api/v1/progress/2026-01-05').set(auth()).send({}).expect(400);
    const res = await request(app).put('/api/v1/progress/2026-01-05').set(auth()).send({ weightKg: 5 }).expect(400);
    expect(res.body.error.details[0].field).toBe('weightKg');
  });
});
