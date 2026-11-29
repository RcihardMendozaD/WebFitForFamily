import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';
import { AppError } from '../lib/errors';

/**
 * Valida req.body con un esquema Zod.
 * Si es válido, reemplaza req.body por los datos ya limpios (trim, minúsculas, etc.).
 * Si no, responde 400 con el detalle de cada campo.
 *
 * <T> es un "genérico": la función sirve para cualquier esquema.
 */
export function validateBody<T>(schema: ZodType<T>): RequestHandler {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) {
      const fields = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      throw new AppError(400, 'VALIDATION_ERROR', 'Datos inválidos', fields);
    }
    req.body = result.data;
    next();
  };
}
