import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { computeNutrition, scaleMenuText, scaleQtyText } from '../src/modules/plan/personal-program';
import { app, registerUser } from './helpers';

let token: string;
const auth = () => ({ Authorization: `Bearer ${token}` });

const betty = {
  sex: 'F' as const,
  age: 52,
  weightKg: 70,
  heightCm: 158,
  bodyFatPct: 35,
  waistCm: 88,
  goal: 'LOSE_FAT' as const,
  activity: 'LOW' as const,
  sleepHours: 6,
  equipment: ['DUMBBELLS' as const, 'BANDS' as const],
  injuries: ['KNEES' as const],
};

beforeEach(async () => {
  token = (await registerUser({ name: 'Betty' })).accessToken;
});

describe('Cálculo del plan personalizado', () => {
  it('reproduce los números del plan RMD con los datos de Richard', () => {
    const n = computeNutrition({
      sex: 'M', age: 35, weightKg: 95.4, heightCm: 172, bodyFatPct: 31.1, waistCm: null,
      goal: 'LOSE_FAT', activity: 'LOW', sleepHours: 7, equipment: [], injuries: [],
    });
    // Documento RMD: TMB media ~1.830, TDEE ~2.650, objetivo 2.200 / 1.950, proteína 185 g
    expect(n.bmr).toBeGreaterThan(1780);
    expect(n.bmr).toBeLessThan(1880);
    expect(n.tdee).toBeGreaterThan(2550);
    expect(n.tdee).toBeLessThan(2750);
    expect(n.weightsKcal).toBeGreaterThanOrEqual(2050);
    expect(n.weightsKcal).toBeLessThanOrEqual(2250);
    expect(n.restKcal).toBeLessThan(n.weightsKcal);
    expect(n.proteinG).toBe(180);
  });

  it('escala porciones del menú y cantidades de compras', () => {
    expect(scaleMenuText('Pechuga a la plancha 180 g + arroz 150 g + 10 g aceite', 0.75)).toBe(
      'Pechuga a la plancha 140 g + arroz 110 g + 10 g aceite',
    );
    expect(scaleQtyText('1,5 kg (crudo)', 0.75)).toBe('1,1 kg (crudo)');
    expect(scaleQtyText('6', 0.75)).toBe('5');
    expect(scaleQtyText('30 unidades (1 bandeja)', 0.75)).toBe('23 unidades (1 bandeja)');
  });
});

describe('POST /api/v1/plan/personalized', () => {
  it('crea el plan con sus calorías, menú escalado, compras y guía', async () => {
    const res = await request(app).post('/api/v1/plan/personalized').set(auth()).send(betty).expect(201);
    expect(res.body.plan.name).toBe('Plan de Betty · 12 semanas');
    expect(res.body.days).toHaveLength(7);
    const weights = res.body.mesocycles[0].nutritionTargets.find((t: { dayType: string }) => t.dayType === 'WEIGHTS');
    expect(weights.calories).toBeLessThan(2000);
    expect(weights.calories).toBeGreaterThanOrEqual(1300);

    const meals = await request(app).get('/api/v1/plan/meals').set(auth()).expect(200);
    expect(meals.body[0].calories).toBeLessThan(2200);
    expect(meals.body[0].meals[1].description).not.toContain('180 g');

    const guide = await request(app).get('/api/v1/plan/guide').set(auth()).expect(200);
    const evaluation = JSON.stringify(guide.body.sections[0]);
    expect(evaluation).toContain('Rodillas');
    expect(evaluation).toContain('70,0 kg');

    const progress = await request(app).get('/api/v1/progress').set(auth()).expect(200);
    expect(progress.body.measurements[0]).toMatchObject({ weightKg: 70, waistCm: 88, bodyFatPct: 35 });

    await request(app).post('/api/v1/plan/personalized').set(auth()).send(betty).expect(409);
  });

  it('valida los datos', async () => {
    const res = await request(app)
      .post('/api/v1/plan/personalized')
      .set(auth())
      .send({ ...betty, weightKg: 10, heightCm: 500 })
      .expect(400);
    const fields = res.body.error.details.map((d: { field: string }) => d.field);
    expect(fields).toEqual(expect.arrayContaining(['weightKg', 'heightCm']));
  });
});
