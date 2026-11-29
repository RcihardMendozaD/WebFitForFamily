import { z } from 'zod';
import { DAY_TYPES, type BlockType, type DayType } from './plan';

// ---------- Fechas ----------

/** Fecha local (America/Lima) en formato YYYY-MM-DD. */
export const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, { message: 'Fecha inválida (usa AAAA-MM-DD)' })
  .refine((value) => {
    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }, { message: 'Fecha inválida' });

const timeOfDaySchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, { message: 'Hora inválida (usa HH:mm)' });

/** Número opcional que acepta null para "borrar" el valor. */
const optionalNumber = (min: number, max: number) =>
  z.number().min(min, { message: `Mínimo ${min}` }).max(max, { message: `Máximo ${max}` }).nullable().optional();

const optionalInt = (min: number, max: number) =>
  z.number().int({ message: 'Debe ser entero' }).min(min).max(max).nullable().optional();

// ---------- Plan (respuestas) ----------

export interface MacroTargets {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export interface PlanSummary {
  id: string;
  name: string;
  startDate: string; // YYYY-MM-DD
  weeks: number;
}

export interface MesocycleView {
  id: string;
  order: number;
  name: string;
  startWeek: number;
  endWeek: number;
  notes: string | null;
}

export interface ExerciseView {
  id: string;
  order: number;
  name: string;
  restSeconds: number;
  /** Descanso como texto si es un rango ("2–3 min"). */
  restLabel: string | null;
  /** Tempo bajada-pausa-subida-pausa ("3-1-1-0"). */
  tempo: string | null;
  alternative: string | null;
  notes: string | null;
  /** Series y reps del mesociclo de esa fecha (null si la fecha está fuera del plan). */
  sets: number | null;
  reps: string | null;
}

export interface BlockView {
  id: string;
  order: number;
  type: BlockType;
  title: string | null;
  durationMin: number | null;
  speedKmh: number | null;
  targetHeartRate: number | null;
  rounds: number | null;
  workSeconds: number | null;
  restSeconds: number | null;
  notes: string | null;
  exercises: ExerciseView[];
}

export interface WorkoutDayView {
  id: string;
  weekday: number;
  title: string;
  variant: string | null;
  dayType: DayType;
  notes: string | null;
  blocks: BlockView[];
}

/** Lo que toca un día concreto: semana, mesociclo, entreno y objetivos de nutrición. */
export interface PlanDayView {
  date: string;
  weekday: number;
  plan: PlanSummary | null;
  /** Semana del plan (1..weeks) o null si la fecha está fuera del plan. */
  week: number | null;
  /** Progresión de esa semana (fase, series, RIR, metas). */
  planWeek: PlanWeekView | null;
  mesocycle: MesocycleView | null;
  dayType: DayType;
  /** true si el tipo de día se cambió a mano para esta fecha. */
  dayTypeOverridden: boolean;
  workoutDay: WorkoutDayView | null;
  nutritionTarget: MacroTargets | null;
}

export interface PlanOverviewPrescription {
  mesocycleOrder: number;
  sets: number;
  reps: string;
}

export interface PlanWeekView {
  week: number;
  phase: string;
  setsLabel: string;
  baseSets: number;
  boostedCount: number;
  rir: string;
  focus: string;
  stepsGoal: number | null;
  zone2Min: number | null;
}

/**
 * Series de un ejercicio en una semana según la progresión del plan:
 * los ejercicios de 3 series siguen la serie base de la semana (y los primeros N llevan +1);
 * los de menos series (ej. face pull 2x) nunca suben, solo bajan en descarga.
 */
export function setsForWeek(prescribed: number, exerciseOrder: number, week: PlanWeekView | null): number {
  if (!week) return prescribed;
  if (prescribed < 3) return Math.min(prescribed, week.baseSets);
  return week.baseSets + (exerciseOrder <= week.boostedCount ? 1 : 0);
}

export interface PlanOverview {
  plan: PlanSummary;
  currentWeek: number | null;
  weeks: PlanWeekView[];
  mesocycles: (MesocycleView & { nutritionTargets: (MacroTargets & { dayType: DayType })[] })[];
  days: (Omit<WorkoutDayView, 'blocks'> & {
    blocks: (Omit<BlockView, 'exercises'> & {
      exercises: (Omit<ExerciseView, 'sets' | 'reps'> & { prescriptions: PlanOverviewPrescription[] })[];
    })[];
  })[];
}

// ---------- Registro de entrenos ----------

export const upsertSetSchema = z.object({
  exerciseId: z.uuid({ message: 'Ejercicio inválido' }),
  setNumber: z.number().int().min(1).max(20),
  weightKg: optionalNumber(0, 1000),
  reps: optionalInt(0, 1000),
  done: z.boolean().default(true),
});

export const blockDoneSchema = z.object({ done: z.boolean() });

export const completeWorkoutSchema = z.object({
  completed: z.boolean(),
  notes: z.string().trim().max(1000).nullable().optional(),
});

export type UpsertSetInput = z.input<typeof upsertSetSchema>;
export type CompleteWorkoutInput = z.input<typeof completeWorkoutSchema>;

export interface SetLogView {
  exerciseId: string;
  setNumber: number;
  weightKg: number | null;
  reps: number | null;
  done: boolean;
}

export interface WorkoutSessionView {
  date: string;
  day: PlanDayView;
  session: { id: string; completedAt: string | null; notes: string | null } | null;
  sets: SetLogView[];
  doneBlockIds: string[];
  /** Última vez que hiciste cada ejercicio (antes de esta fecha), para saber qué peso usar. */
  previous: Record<string, { date: string; sets: Omit<SetLogView, 'exerciseId'>[] }>;
}

export interface WorkoutHistoryItem {
  date: string;
  title: string | null;
  completedAt: string | null;
  setsDone: number;
  /** Suma de peso × reps de las series hechas. */
  volumeKg: number;
  blocksDone: number;
}

// ---------- Nutrición ----------

export const foodEntrySchema = z.object({
  name: z.string().trim().min(1, { message: 'Escribe qué comiste' }).max(100),
  calories: z.number().int({ message: 'Debe ser entero' }).min(0).max(10000),
  proteinG: z.number().int().min(0).max(1000).default(0),
  carbsG: z.number().int().min(0).max(1000).default(0),
  fatG: z.number().int().min(0).max(1000).default(0),
});

export const dayTypeOverrideSchema = z.object({
  /** null = volver al tipo de día del plan. */
  dayType: z.enum(DAY_TYPES).nullable(),
});

export type FoodEntryInput = z.input<typeof foodEntrySchema>;

export interface FoodEntryView extends MacroTargets {
  id: string;
  date: string;
  name: string;
  createdAt: string;
}

export interface NutritionDayView {
  date: string;
  dayType: DayType;
  dayTypeOverridden: boolean;
  mesocycleName: string | null;
  target: MacroTargets | null;
  totals: MacroTargets;
  entries: FoodEntryView[];
  supplements: SupplementDayItem[];
}

// ---------- Suplementos ----------

export const supplementSchema = z.object({
  name: z.string().trim().min(1, { message: 'Escribe el nombre' }).max(80),
  dose: z.string().trim().min(1, { message: 'Escribe la dosis' }).max(40),
  timeOfDay: timeOfDaySchema,
  notes: z.string().trim().max(500).nullable().optional(),
});

export const updateSupplementSchema = supplementSchema.partial().extend({
  isActive: z.boolean().optional(),
});

export const supplementTakenSchema = z.object({ taken: z.boolean() });

export type SupplementInput = z.input<typeof supplementSchema>;
export type UpdateSupplementInput = z.input<typeof updateSupplementSchema>;

export interface SupplementView {
  id: string;
  name: string;
  dose: string;
  timeOfDay: string;
  notes: string | null;
  isActive: boolean;
}

export interface SupplementDayItem extends SupplementView {
  taken: boolean;
}

// ---------- Progreso corporal ----------

export const MEASUREMENT_FIELDS = [
  'weightKg',
  'waistCm',
  'chestCm',
  'hipCm',
  'armCm',
  'thighCm',
  'bodyFatPct',
] as const;
export type MeasurementField = (typeof MEASUREMENT_FIELDS)[number];

export const MEASUREMENT_LABELS_ES: Record<MeasurementField, string> = {
  weightKg: 'Peso (kg)',
  waistCm: 'Cintura (cm)',
  chestCm: 'Pecho (cm)',
  hipCm: 'Cadera (cm)',
  armCm: 'Brazo (cm)',
  thighCm: 'Muslo (cm)',
  bodyFatPct: 'Grasa corporal (%)',
};

export const measurementSchema = z
  .object({
    weightKg: optionalNumber(20, 400),
    waistCm: optionalNumber(30, 300),
    chestCm: optionalNumber(30, 300),
    hipCm: optionalNumber(30, 300),
    armCm: optionalNumber(10, 100),
    thighCm: optionalNumber(20, 150),
    bodyFatPct: optionalNumber(2, 70),
    notes: z.string().trim().max(500).nullable().optional(),
  })
  .refine((data) => MEASUREMENT_FIELDS.some((field) => data[field] != null), {
    message: 'Registra al menos una medida',
    path: ['weightKg'],
  });

export type MeasurementInput = z.input<typeof measurementSchema>;

export type BodyMeasurementView = { date: string; notes: string | null } & Record<
  MeasurementField,
  number | null
>;

export interface ProgressView {
  planStartDate: string | null;
  measurements: BodyMeasurementView[]; // de la más antigua a la más reciente
  summary: {
    startWeightKg: number | null;
    currentWeightKg: number | null;
    changeKg: number | null;
  };
}
