import { z } from 'zod';
import type { DayType } from './plan';

// ---------- Perfiles de la familia ----------

/** Perfil que aparece en "¿Quién entrena hoy?" (sin datos sensibles). */
export interface FamilyProfile {
  name: string;
  email: string;
  avatarColor: string;
}

// ---------- Guía del plan (contenido del documento) ----------

/** Bloques de contenido. En los textos, **negrita** se muestra resaltada. */
export type GuideBlock =
  | { type: 'p'; text: string }
  | { type: 'list'; items: string[]; ordered?: boolean }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'callout'; tone: 'info' | 'warn' | 'success'; text: string }
  /** Lista que se puede marcar (el estado se guarda en checkmarks con la clave guide:<id>:<índice>). */
  | { type: 'checklist'; id: string; items: string[] }
  | { type: 'heading'; text: string };

export interface GuideSection {
  id: string;
  emoji: string;
  title: string;
  summary: string;
  blocks: GuideBlock[];
}

export interface GuideView {
  planName: string;
  sections: GuideSection[];
}

// ---------- Menú semanal ----------

export interface MealView {
  order: number;
  name: string;
  time: string;
  description: string;
}

export interface MealDayView {
  weekday: number;
  label: string;
  dayType: DayType;
  calories: number;
  proteinG: number;
  meals: MealView[];
}

// ---------- Compras ----------

export interface ShoppingItemView {
  id: string;
  order: number;
  category: string;
  name: string;
  weeklyQty: string;
  monthlyQty: string;
  perishable: boolean;
}

// ---------- Checklists ----------

/** Clave de una marca: minúsculas, números y : - _ (ej. "shop:week:2026-11-30:uuid"). */
export const checkmarkKeySchema = z
  .string()
  .min(3)
  .max(160)
  .regex(/^[a-z0-9:_-]+$/i, { message: 'Clave inválida' });

export const setCheckmarkSchema = z.object({
  key: checkmarkKeySchema,
  checked: z.boolean(),
});

export type SetCheckmarkInput = z.input<typeof setCheckmarkSchema>;
