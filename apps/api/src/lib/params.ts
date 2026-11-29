// Validación de parámetros de la URL (/:date, /:id). Si no son válidos -> 400.
import { isoDateSchema } from '@fitplan/shared';
import { z } from 'zod';
import { AppError } from './errors';

const uuidSchema = z.uuid();

export function parseDateParam(value: unknown): string {
  const result = isoDateSchema.safeParse(value);
  if (!result.success) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Fecha inválida (usa AAAA-MM-DD)', [
      { field: 'date', message: result.error.issues[0]?.message ?? 'Fecha inválida' },
    ]);
  }
  return result.data;
}

export function parseIdParam(value: unknown, field = 'id'): string {
  const result = uuidSchema.safeParse(value);
  if (!result.success) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Identificador inválido', [
      { field, message: 'Debe ser un UUID' },
    ]);
  }
  return result.data;
}

export function parseIntParam(value: unknown, field: string, min: number, max: number): number {
  const number = Number(value);
  if (!Number.isInteger(number) || number < min || number > max) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Parámetro inválido', [
      { field, message: `Debe ser un entero entre ${min} y ${max}` },
    ]);
  }
  return number;
}
