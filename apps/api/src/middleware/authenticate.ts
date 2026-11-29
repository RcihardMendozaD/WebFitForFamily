import type { RequestHandler } from 'express';
import { unauthorized } from '../lib/errors';
import { verifyAccessToken } from '../modules/auth/token.service';

/**
 * Exige un header "Authorization: Bearer <accessToken>" válido.
 * Si es correcto, deja el id del usuario en res.locals.userId.
 */
export const authenticate: RequestHandler = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    throw unauthorized('Falta el token de acceso');
  }
  const token = header.slice('Bearer '.length).trim();
  const payload = verifyAccessToken(token); // lanza 401 si es inválido o venció
  res.locals.userId = payload.sub;
  next();
};
