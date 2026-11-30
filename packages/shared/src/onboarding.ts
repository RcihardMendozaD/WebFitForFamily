import { z } from 'zod';

// Datos que llena cada perfil para generar su plan personalizado (como la evaluación del plan RMD).

export const SEXES = ['M', 'F'] as const;
export const GOALS = ['LOSE_FAT', 'RECOMP', 'GAIN_MUSCLE'] as const;
export const ACTIVITY_LEVELS = ['LOW', 'MODERATE', 'HIGH'] as const;
export const EQUIPMENT = ['DUMBBELLS', 'BENCH', 'BANDS', 'PULLUP_BAR'] as const;
export const INJURIES = ['SHOULDERS', 'KNEES', 'BACK'] as const;

export const SEX_LABELS_ES: Record<(typeof SEXES)[number], string> = { M: 'Hombre', F: 'Mujer' };
export const GOAL_LABELS_ES: Record<(typeof GOALS)[number], string> = {
  LOSE_FAT: 'Perder grasa',
  RECOMP: 'Recomposición (bajar grasa y ganar músculo)',
  GAIN_MUSCLE: 'Ganar músculo',
};
export const ACTIVITY_LABELS_ES: Record<(typeof ACTIVITY_LEVELS)[number], string> = {
  LOW: 'Poco activo (oficina, < 6.000 pasos)',
  MODERATE: 'Moderado (6.000–9.000 pasos)',
  HIGH: 'Muy activo (> 9.000 pasos o trabajo físico)',
};
export const EQUIPMENT_LABELS_ES: Record<(typeof EQUIPMENT)[number], string> = {
  DUMBBELLS: 'Mancuernas',
  BENCH: 'Banco',
  BANDS: 'Bandas elásticas',
  PULLUP_BAR: 'Barra de dominadas',
};
export const INJURY_LABELS_ES: Record<(typeof INJURIES)[number], string> = {
  SHOULDERS: 'Hombros',
  KNEES: 'Rodillas',
  BACK: 'Espalda baja',
};

export const onboardingSchema = z.object({
  sex: z.enum(SEXES, { message: 'Elige una opción' }),
  age: z.number({ message: 'Escribe tu edad' }).int().min(14, 'Mínimo 14 años').max(90, 'Máximo 90 años'),
  weightKg: z.number({ message: 'Escribe tu peso' }).min(30, 'Mínimo 30 kg').max(250, 'Máximo 250 kg'),
  heightCm: z.number({ message: 'Escribe tu estatura' }).min(120, 'Mínimo 120 cm').max(220, 'Máximo 220 cm'),
  bodyFatPct: z.number().min(5).max(60).nullable().optional(),
  waistCm: z.number().min(40).max(200).nullable().optional(),
  goal: z.enum(GOALS, { message: 'Elige tu objetivo' }),
  activity: z.enum(ACTIVITY_LEVELS, { message: 'Elige tu nivel de actividad' }),
  /** Horas de sueño promedio (ajusta cuán agresivo es el déficit). */
  sleepHours: z.number().min(3).max(12).nullable().optional(),
  equipment: z.array(z.enum(EQUIPMENT)).max(EQUIPMENT.length).default([]),
  injuries: z.array(z.enum(INJURIES)).max(INJURIES.length).default([]),
});

export type OnboardingInput = z.input<typeof onboardingSchema>;
export type OnboardingData = z.output<typeof onboardingSchema>;
