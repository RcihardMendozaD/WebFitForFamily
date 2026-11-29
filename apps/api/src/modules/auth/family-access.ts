// Código de acceso de la familia: protege la lista de perfiles y la entrada sin contraseña.
import { createHash, timingSafeEqual } from 'node:crypto';
import type { RequestHandler } from 'express';
import { env } from '../../config/env';
import { AppError } from '../../lib/errors';

const sha256 = (value: string) => createHash('sha256').update(value, 'utf8').digest();

/** Compara en tiempo constante (no revela por tiempo cuántos caracteres acertaste). */
export function isFamilyCodeValid(code: unknown): boolean {
  const expected = env.FAMILY_ACCESS_CODE;
  if (!expected) return true; // sin código configurado (desarrollo)
  if (typeof code !== 'string' || code.length === 0 || code.length > 200) return false;
  return timingSafeEqual(sha256(code.trim()), sha256(expected));
}

export const familyCodeRequired = () =>
  new AppError(401, 'FAMILY_CODE_REQUIRED', 'Escribe el código de la familia');

/** Exige el header "X-Family-Code" cuando hay código configurado. */
export const requireFamilyCode: RequestHandler = (req, _res, next) => {
  if (!isFamilyCodeValid(req.headers['x-family-code'])) throw familyCodeRequired();
  next();
};

export function isRegistrationOpen(): boolean {
  if (env.ALLOW_REGISTRATION) return env.ALLOW_REGISTRATION === 'true';
  return env.NODE_ENV !== 'production';
}

export const requireOpenRegistration: RequestHandler = (_req, _res, next) => {
  if (!isRegistrationOpen()) {
    throw new AppError(403, 'REGISTRATION_CLOSED', 'El registro de cuentas nuevas está cerrado');
  }
  next();
};
