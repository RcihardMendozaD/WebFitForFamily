// Datos iniciales (seed) para desarrollo: un usuario demo con el plan de 12 semanas.
// Ejecutar con:  pnpm db:seed
// Es idempotente: si lo corres de nuevo, rehace el plan y suplementos SOLO del usuario demo.
import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { hash } from 'bcryptjs';
import { PrismaClient, type BlockType, type DayType } from '../src/generated/prisma/client';

if (process.env.NODE_ENV === 'production' && process.env.SEED_ALLOW_PRODUCTION !== 'true') {
  console.error('El seed no se ejecuta en producción (usa SEED_ALLOW_PRODUCTION=true si es a propósito).');
  process.exit(1);
}

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error('Falta DATABASE_URL (copia apps/api/.env.example a apps/api/.env).');
  process.exit(1);
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: databaseUrl }) });

const SEED_EMAIL = (process.env.SEED_USER_EMAIL ?? 'demo@fitplan.local').toLowerCase();
const SEED_PASSWORD = process.env.SEED_USER_PASSWORD ?? 'FitPlan123!';
const SEED_NAME = process.env.SEED_USER_NAME ?? 'Demo';

// ---------- Datos del plan ----------

/** [Mes 1, Mes 2, Mes 3] -> series y reps de cada mesociclo */
type Prescription = [sets: number, reps: string];
type MonthlyPrescription = [Prescription, Prescription, Prescription];

interface ExerciseSeed {
  name: string;
  restSeconds: number;
  alternative?: string;
  plan: MonthlyPrescription;
}

interface BlockSeed {
  type: BlockType;
  durationMin?: number;
  speedKmh?: number;
  targetHeartRate?: number;
  rounds?: number;
  workSeconds?: number;
  restSeconds?: number;
  notes?: string;
  exercises?: ExerciseSeed[];
}

interface DaySeed {
  weekday: number; // 1 = lunes ... 7 = domingo
  title: string;
  variant?: string;
  dayType: DayType;
  notes?: string;
  blocks: BlockSeed[];
}

// Progresión típica: Mes 1 volumen moderado, Mes 2 más series, Mes 3 más intensidad.
const HYPERTROPHY: MonthlyPrescription = [[3, '12'], [4, '10-12'], [4, '8-10']];
const ISOLATION: MonthlyPrescription = [[3, '15'], [3, '12-15'], [4, '12']];
const CORE: MonthlyPrescription = [[3, '15'], [3, '20'], [4, '20']];

const warmupWalk: BlockSeed = {
  type: 'WALK',
  durationMin: 10,
  speedKmh: 5.5,
  targetHeartRate: 110,
  notes: 'Calentamiento en cinta',
};

const postWalk: BlockSeed = {
  type: 'WALK',
  durationMin: 25,
  speedKmh: 6,
  targetHeartRate: 125,
  notes: 'Cardio suave después de pesas (zona 2)',
};

const days: DaySeed[] = [
  {
    weekday: 1,
    title: 'Pecho y tríceps',
    variant: 'A',
    dayType: 'WEIGHTS',
    blocks: [
      warmupWalk,
      {
        type: 'WEIGHTS',
        exercises: [
          { name: 'Press de banca con barra', restSeconds: 120, alternative: 'Press con mancuernas', plan: HYPERTROPHY },
          { name: 'Press inclinado con mancuernas', restSeconds: 90, alternative: 'Press inclinado en máquina', plan: HYPERTROPHY },
          { name: 'Aperturas en polea', restSeconds: 60, alternative: 'Pec deck', plan: ISOLATION },
          { name: 'Fondos en paralelas', restSeconds: 90, alternative: 'Fondos en banco', plan: HYPERTROPHY },
          { name: 'Extensión de tríceps en polea', restSeconds: 60, alternative: 'Press francés', plan: ISOLATION },
        ],
      },
      postWalk,
    ],
  },
  {
    weekday: 2,
    title: 'Espalda, bíceps y antebrazo',
    variant: 'A',
    dayType: 'WEIGHTS',
    blocks: [
      warmupWalk,
      {
        type: 'WEIGHTS',
        exercises: [
          { name: 'Jalón al pecho', restSeconds: 90, alternative: 'Dominadas asistidas', plan: HYPERTROPHY },
          { name: 'Remo con barra', restSeconds: 120, alternative: 'Remo en máquina', plan: HYPERTROPHY },
          { name: 'Remo con mancuerna a una mano', restSeconds: 90, alternative: 'Remo en polea baja', plan: HYPERTROPHY },
          { name: 'Curl con barra', restSeconds: 60, alternative: 'Curl con mancuernas', plan: ISOLATION },
          { name: 'Curl de muñeca', restSeconds: 45, alternative: 'Farmer walk', plan: ISOLATION },
        ],
      },
      postWalk,
    ],
  },
  {
    weekday: 3,
    title: 'Pierna',
    dayType: 'WEIGHTS',
    blocks: [
      warmupWalk,
      {
        type: 'WEIGHTS',
        exercises: [
          { name: 'Sentadilla con barra', restSeconds: 150, alternative: 'Sentadilla en Smith', plan: HYPERTROPHY },
          { name: 'Prensa de piernas', restSeconds: 120, alternative: 'Sentadilla búlgara', plan: HYPERTROPHY },
          { name: 'Peso muerto rumano', restSeconds: 120, alternative: 'Curl femoral tumbado', plan: HYPERTROPHY },
          { name: 'Extensión de cuádriceps', restSeconds: 60, alternative: 'Zancadas', plan: ISOLATION },
          { name: 'Elevación de talones', restSeconds: 45, alternative: 'Gemelos en prensa', plan: ISOLATION },
        ],
      },
    ],
  },
  {
    weekday: 4,
    title: 'Hombros y abdomen + cardio',
    dayType: 'WEIGHTS',
    blocks: [
      warmupWalk,
      {
        type: 'WEIGHTS',
        exercises: [
          { name: 'Press militar con mancuernas', restSeconds: 120, alternative: 'Press en máquina', plan: HYPERTROPHY },
          { name: 'Elevaciones laterales', restSeconds: 60, alternative: 'Laterales en polea', plan: ISOLATION },
          { name: 'Pájaros (deltoide posterior)', restSeconds: 60, alternative: 'Face pull', plan: ISOLATION },
          { name: 'Crunch en polea', restSeconds: 45, alternative: 'Crunch en suelo', plan: CORE },
          { name: 'Plancha (segundos)', restSeconds: 45, alternative: 'Dead bug', plan: [[3, '30'], [3, '45'], [3, '60']] },
        ],
      },
      { type: 'HIIT', rounds: 8, workSeconds: 30, restSeconds: 60, notes: 'Bicicleta o cinta' },
    ],
  },
  {
    weekday: 5,
    title: 'Pecho y tríceps',
    variant: 'B',
    dayType: 'WEIGHTS',
    blocks: [
      warmupWalk,
      {
        type: 'WEIGHTS',
        exercises: [
          { name: 'Press inclinado con barra', restSeconds: 120, alternative: 'Press inclinado en Smith', plan: HYPERTROPHY },
          { name: 'Press plano con mancuernas', restSeconds: 90, alternative: 'Press en máquina', plan: HYPERTROPHY },
          { name: 'Cruce de poleas', restSeconds: 60, alternative: 'Aperturas con mancuernas', plan: ISOLATION },
          { name: 'Press cerrado', restSeconds: 90, alternative: 'Fondos en banco', plan: HYPERTROPHY },
          { name: 'Extensión de tríceps sobre la cabeza', restSeconds: 60, alternative: 'Patada de tríceps', plan: ISOLATION },
        ],
      },
      postWalk,
    ],
  },
  {
    weekday: 6,
    title: 'Espalda y bíceps',
    variant: 'B',
    dayType: 'WEIGHTS',
    blocks: [
      warmupWalk,
      {
        type: 'WEIGHTS',
        exercises: [
          { name: 'Dominadas', restSeconds: 120, alternative: 'Jalón agarre neutro', plan: HYPERTROPHY },
          { name: 'Remo en polea baja', restSeconds: 90, alternative: 'Remo en T', plan: HYPERTROPHY },
          { name: 'Pullover en polea', restSeconds: 60, alternative: 'Pullover con mancuerna', plan: ISOLATION },
          { name: 'Curl martillo', restSeconds: 60, alternative: 'Curl en polea', plan: ISOLATION },
          { name: 'Curl concentrado', restSeconds: 60, alternative: 'Curl predicador', plan: ISOLATION },
        ],
      },
      postWalk,
    ],
  },
  {
    weekday: 7,
    title: 'Descanso o fútbol',
    dayType: 'REST',
    notes: 'Si juegas fútbol, cuenta como cardio. Si no, caminata suave.',
    blocks: [{ type: 'WALK', durationMin: 40, speedKmh: 5.5, targetHeartRate: 115, notes: 'Caminata opcional' }],
  },
];

const mesocycles = [
  { order: 1, name: 'Arranque', startWeek: 1, endWeek: 4, notes: 'Técnica y adaptación' },
  { order: 2, name: 'Quema', startWeek: 5, endWeek: 8, notes: 'Más volumen y déficit calórico' },
  { order: 3, name: 'Definición', startWeek: 9, endWeek: 12, notes: 'Intensidad alta y déficit controlado' },
];

/** Objetivos de ejemplo por mes y tipo de día (ajústalos a tu caso). */
const nutritionByMonth: Record<number, Record<DayType, [kcal: number, p: number, c: number, f: number]>> = {
  1: { WEIGHTS: [2300, 170, 240, 70], REST: [2000, 170, 170, 70], REFEED: [2600, 160, 320, 65] },
  2: { WEIGHTS: [2100, 180, 200, 65], REST: [1850, 180, 140, 65], REFEED: [2500, 170, 300, 60] },
  3: { WEIGHTS: [1950, 185, 170, 60], REST: [1750, 185, 120, 60], REFEED: [2400, 170, 290, 60] },
};

const supplements = [
  { name: 'Creatina monohidratada', dose: '5 g', timeOfDay: '07:00', notes: 'Todos los días, con agua' },
  { name: 'Multivitamínico', dose: '1 tableta', timeOfDay: '13:00', notes: 'Con el almuerzo' },
  { name: 'Omega 3', dose: '2 cápsulas', timeOfDay: '13:00', notes: 'Con el almuerzo' },
  { name: 'Proteína whey', dose: '30 g', timeOfDay: '19:00', notes: 'Después de entrenar' },
];

/** Lunes de la semana actual en Lima (fecha sin hora). */
function mondayOfCurrentWeekInLima(): Date {
  const todayLima = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima' }).format(new Date());
  const date = new Date(`${todayLima}T00:00:00Z`);
  const isoWeekday = date.getUTCDay() === 0 ? 7 : date.getUTCDay();
  date.setUTCDate(date.getUTCDate() - (isoWeekday - 1));
  return date;
}

async function main() {
  const passwordHash = await hash(SEED_PASSWORD, 12);
  const user = await prisma.user.upsert({
    where: { email: SEED_EMAIL },
    update: { name: SEED_NAME, passwordHash },
    create: { email: SEED_EMAIL, name: SEED_NAME, passwordHash },
  });

  // Rehacemos el plan y los suplementos del usuario demo (solo de este usuario).
  await prisma.plan.deleteMany({ where: { userId: user.id } });
  await prisma.supplement.deleteMany({ where: { userId: user.id } });

  const plan = await prisma.plan.create({
    data: {
      userId: user.id,
      name: 'Plan 12 semanas',
      startDate: mondayOfCurrentWeekInLima(),
      weeks: 12,
      mesocycles: {
        create: mesocycles.map((m) => ({
          ...m,
          nutritionTargets: {
            create: (Object.entries(nutritionByMonth[m.order]) as [DayType, number[]][]).map(
              ([dayType, [calories, proteinG, carbsG, fatG]]) => ({ dayType, calories, proteinG, carbsG, fatG }),
            ),
          },
        })),
      },
    },
    include: { mesocycles: { orderBy: { order: 'asc' } } },
  });

  for (const day of days) {
    const workoutDay = await prisma.workoutDay.create({
      data: {
        planId: plan.id,
        weekday: day.weekday,
        title: day.title,
        variant: day.variant,
        dayType: day.dayType,
        notes: day.notes,
      },
    });

    for (const [blockIndex, block] of day.blocks.entries()) {
      const { exercises = [], ...blockData } = block;
      await prisma.block.create({
        data: {
          ...blockData,
          workoutDayId: workoutDay.id,
          order: blockIndex + 1,
          exercises: {
            create: exercises.map((exercise, exerciseIndex) => ({
              order: exerciseIndex + 1,
              name: exercise.name,
              restSeconds: exercise.restSeconds,
              alternative: exercise.alternative,
              prescriptions: {
                create: plan.mesocycles.map((mesocycle, monthIndex) => ({
                  mesocycleId: mesocycle.id,
                  sets: exercise.plan[monthIndex][0],
                  reps: exercise.plan[monthIndex][1],
                })),
              },
            })),
          },
        },
      });
    }
  }

  await prisma.supplement.createMany({
    data: supplements.map((s) => ({ ...s, userId: user.id })),
  });

  const counts = {
    mesocycles: await prisma.mesocycle.count({ where: { planId: plan.id } }),
    workoutDays: await prisma.workoutDay.count({ where: { planId: plan.id } }),
    exercises: await prisma.exercise.count({ where: { block: { workoutDay: { planId: plan.id } } } }),
    nutritionTargets: await prisma.nutritionTarget.count({ where: { mesocycle: { planId: plan.id } } }),
    supplements: await prisma.supplement.count({ where: { userId: user.id } }),
  };
  console.log(`Seed listo para ${SEED_EMAIL}:`, counts);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
