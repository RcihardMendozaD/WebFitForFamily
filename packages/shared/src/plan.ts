// Enumeraciones del dominio del plan de entrenamiento.
// Deben coincidir con los enums de Prisma (apps/api/prisma/schema.prisma).

/** Tipo de día para la nutrición. */
export const DAY_TYPES = ['WEIGHTS', 'REST', 'REFEED'] as const;
export type DayType = (typeof DAY_TYPES)[number]; // 'WEIGHTS' | 'REST' | 'REFEED'

/** Tipo de bloque dentro de un día de entrenamiento. */
export const BLOCK_TYPES = ['WALK', 'WEIGHTS', 'HIIT', 'WARMUP', 'CARDIO', 'MOBILITY'] as const;
export type BlockType = (typeof BLOCK_TYPES)[number];

/** Días de la semana (ISO: 1 = lunes ... 7 = domingo). */
export const WEEKDAY_LABELS_ES: Record<number, string> = {
  1: 'Lunes',
  2: 'Martes',
  3: 'Miércoles',
  4: 'Jueves',
  5: 'Viernes',
  6: 'Sábado',
  7: 'Domingo',
};

export const DAY_TYPE_LABELS_ES: Record<DayType, string> = {
  WEIGHTS: 'Pesas',
  REST: 'Descanso',
  REFEED: 'Recarga',
};
