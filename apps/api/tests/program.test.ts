import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { env } from '../src/config/env';
import { addDaysIso, setsForWeek } from '@fitplan/shared';
import { prisma } from '../src/lib/prisma';
import { createRmdProgram, RMD_START_DATE } from '../src/modules/plan/rmd-program';
import { app, registerUser } from './helpers';

let token: string;
let userId: string;
const auth = () => ({ Authorization: `Bearer ${token}` });

beforeEach(async () => {
  const res = await registerUser();
  token = res.accessToken;
  userId = res.user.id;
});

describe('Perfiles de la familia', () => {
  it('lista solo los usuarios marcados como perfil, en orden, sin datos sensibles', async () => {
    await prisma.user.update({ where: { id: userId }, data: { profileOrder: 2, avatarColor: '#3DDC84' } });
    const other = await registerUser({ email: 'willy@example.com', name: 'Willy' });
    await prisma.user.update({ where: { id: other.user.id }, data: { profileOrder: 1, avatarColor: '#E50914' } });
    await registerUser({ email: 'nadie@example.com', name: 'Nadie' }); // no es perfil

    const res = await request(app).get('/api/v1/auth/profiles').expect(200);
    expect(res.body).toEqual([
      { name: 'Willy', email: 'willy@example.com', avatarColor: '#E50914' },
      { name: 'Ana Prueba', email: 'ana@example.com', avatarColor: '#3DDC84' },
    ]);
    expect(JSON.stringify(res.body)).not.toContain('password');
  });
});

describe('Entrada sin contraseña de los perfiles', () => {
  it('entra con un perfil de la familia y rechaza cuentas que no son perfil', async () => {
    await prisma.user.update({ where: { id: userId }, data: { profileOrder: 1 } });
    const res = await request(app).post('/api/v1/auth/profile-login').send({ email: 'ANA@example.com' }).expect(200);
    expect(res.body.user.email).toBe('ana@example.com');
    expect(res.body.accessToken).toEqual(expect.any(String));
    await request(app).get('/api/v1/auth/me').set({ Authorization: `Bearer ${res.body.accessToken}` }).expect(200);

    await registerUser({ email: 'normal@example.com' }); // no es perfil
    await request(app).post('/api/v1/auth/profile-login').send({ email: 'normal@example.com' }).expect(401);
    await request(app).post('/api/v1/auth/profile-login').send({ email: 'noexiste@example.com' }).expect(401);
  });
});

describe('Código de la familia y registro cerrado', () => {
  afterEach(() => {
    env.FAMILY_ACCESS_CODE = undefined;
    env.ALLOW_REGISTRATION = undefined;
  });

  it('exige el código para ver perfiles y para entrar sin contraseña', async () => {
    await prisma.user.update({ where: { id: userId }, data: { profileOrder: 1 } });
    env.FAMILY_ACCESS_CODE = 'codigo-familia-123';

    const noCode = await request(app).get('/api/v1/auth/profiles').expect(401);
    expect(noCode.body.error.code).toBe('FAMILY_CODE_REQUIRED');
    await request(app).get('/api/v1/auth/profiles').set('X-Family-Code', 'malo').expect(401);
    await request(app).get('/api/v1/auth/profiles').set('X-Family-Code', 'codigo-familia-123').expect(200);

    await request(app).post('/api/v1/auth/profile-login').send({ email: 'ana@example.com' }).expect(401);
    await request(app)
      .post('/api/v1/auth/profile-login')
      .send({ email: 'ana@example.com', accessCode: 'codigo-familia-12' })
      .expect(401);
    await request(app)
      .post('/api/v1/auth/profile-login')
      .send({ email: 'ana@example.com', accessCode: 'codigo-familia-123' })
      .expect(200);
  });

  it('cierra el registro con ALLOW_REGISTRATION=false', async () => {
    env.ALLOW_REGISTRATION = 'false';
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Intruso', email: 'x@example.com', password: 'SuperSecreta123' })
      .expect(403);
    expect(res.body.error.code).toBe('REGISTRATION_CLOSED');
  });
});

describe('Programa RMD', () => {
  beforeEach(async () => {
    await createRmdProgram(prisma, userId);
  });

  it('aplica la progresión semanal de series y las reps de cada fase', async () => {
    // Semana 1 (lunes): 2 series, reps F1
    const w1 = await request(app).get(`/api/v1/plan/days/${RMD_START_DATE}`).set(auth()).expect(200);
    expect(w1.body.planWeek).toMatchObject({ week: 1, phase: 'Adaptación', rir: '3–4', stepsGoal: 7000 });
    expect(w1.body.nutritionTarget).toEqual({ calories: 2200, proteinG: 185, carbsG: 220, fatG: 60 });
    const w1Ex = w1.body.workoutDay.blocks[1].exercises;
    expect(w1Ex[0]).toMatchObject({ sets: 2, reps: '10–12', tempo: '3-1-1-0', restLabel: '2–3 min' });

    // Semana 7 (lunes): 4 series en ejercicios 1–2, 3 en el resto, face pull se queda en 2; reps F2
    const w7 = await request(app).get(`/api/v1/plan/days/${addDaysIso(RMD_START_DATE, 42)}`).set(auth()).expect(200);
    const sets = w7.body.workoutDay.blocks[1].exercises.map((e: { sets: number }) => e.sets);
    expect(sets).toEqual([4, 4, 3, 3, 3, 3, 3, 2]);
    expect(w7.body.workoutDay.blocks[1].exercises[0].reps).toBe('8–10');

    // Miércoles: día de descanso -> 1.950 kcal
    const wed = await request(app).get(`/api/v1/plan/days/${addDaysIso(RMD_START_DATE, 2)}`).set(auth()).expect(200);
    expect(wed.body.dayType).toBe('REST');
    expect(wed.body.nutritionTarget.calories).toBe(1950);
  });

  it('entrega menú de 7 días, compras y guía', async () => {
    const meals = await request(app).get('/api/v1/plan/meals').set(auth()).expect(200);
    expect(meals.body).toHaveLength(7);
    expect(meals.body[0]).toMatchObject({ weekday: 1, calories: 2200, proteinG: 195 });
    expect(meals.body[0].meals.map((m: { time: string }) => m.time)).toEqual(['07:00', '13:00', '17:30', '20:45']);

    const shopping = await request(app).get('/api/v1/plan/shopping').set(auth()).expect(200);
    expect(shopping.body.find((i: { name: string }) => i.name === 'Pechuga de pollo sin piel')).toMatchObject({
      weeklyQty: '1,5 kg (crudo)',
      monthlyQty: '6 kg (crudo)',
      perishable: true,
    });

    const guide = await request(app).get('/api/v1/plan/guide').set(auth()).expect(200);
    expect(guide.body.sections.map((s: { id: string }) => s.id)).toContain('intercambios');
  });

  it('crea la medición inicial y los suplementos del documento', async () => {
    const progress = await request(app).get('/api/v1/progress').set(auth()).expect(200);
    expect(progress.body.measurements[0]).toMatchObject({ date: '2026-11-29', weightKg: 95.4, bodyFatPct: 31.1 });
    const supplements = await request(app).get('/api/v1/supplements').set(auth()).expect(200);
    expect(supplements.body.map((s: { name: string }) => s.name)).toContain('Creatina monohidratada');
  });
});

describe('Checklists', () => {
  it('marca, lista por prefijo, desmarca y reinicia', async () => {
    const put = (key: string, checked: boolean) =>
      request(app).put('/api/v1/checks').set(auth()).send({ key, checked }).expect(200);
    await put('shop:week:2026-11-30:a', true);
    await put('shop:week:2026-11-30:b', true);
    await put('shop:week:2026-12-07:a', true);
    await put('shop:week:2026-11-30:a', true); // idempotente

    let res = await request(app).get('/api/v1/checks?prefix=shop:week:2026-11-30').set(auth()).expect(200);
    expect(res.body).toEqual(['shop:week:2026-11-30:a', 'shop:week:2026-11-30:b']);

    await put('shop:week:2026-11-30:a', false);
    await request(app).delete('/api/v1/checks?prefix=shop:week:2026-11-30').set(auth()).expect(204);
    res = await request(app).get('/api/v1/checks?prefix=shop:week').set(auth()).expect(200);
    expect(res.body).toEqual(['shop:week:2026-12-07:a']);
  });

  it('valida la clave y el prefijo', async () => {
    await request(app).put('/api/v1/checks').set(auth()).send({ key: 'mal clave!', checked: true }).expect(400);
    await request(app).get('/api/v1/checks').set(auth()).expect(400);
  });
});

describe('setsForWeek', () => {
  const week = (baseSets: number, boostedCount: number) => ({
    week: 1, phase: '', setsLabel: '', rir: '', focus: '', stepsGoal: null, zone2Min: null, baseSets, boostedCount,
  });
  it('sigue la serie base, suma una a los primeros N y no sube ejercicios de 2 series', () => {
    expect(setsForWeek(3, 1, week(2, 0))).toBe(2);
    expect(setsForWeek(3, 1, week(3, 2))).toBe(4);
    expect(setsForWeek(3, 3, week(3, 2))).toBe(3);
    expect(setsForWeek(2, 8, week(3, 2))).toBe(2);
    expect(setsForWeek(3, 1, null)).toBe(3);
  });
});
