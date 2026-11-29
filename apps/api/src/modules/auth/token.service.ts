import { createHash, randomBytes, randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { ACCESS_TOKEN_TTL_SECONDS, REFRESH_TOKEN_TTL_DAYS } from '@fitplan/shared';
import { env } from '../../config/env';
import { unauthorized } from '../../lib/errors';

/** Lo que guardamos dentro del JWT. "sub" (subject) = id del usuario. */
export interface AccessTokenPayload {
  sub: string;
}

const JWT_ALGORITHM = 'HS256';
const JWT_ISSUER = 'fitplan-api';

export function signAccessToken(userId: string): string {
  return jwt.sign({}, env.JWT_ACCESS_SECRET, {
    algorithm: JWT_ALGORITHM,
    expiresIn: ACCESS_TOKEN_TTL_SECONDS,
    issuer: JWT_ISSUER,
    subject: userId,
  });
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  try {
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET, {
      algorithms: [JWT_ALGORITHM],
      issuer: JWT_ISSUER,
    });
    if (typeof decoded === 'string' || typeof decoded.sub !== 'string') {
      throw unauthorized('Token inválido');
    }
    return { sub: decoded.sub };
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw unauthorized('El token venció');
    }
    throw unauthorized('Token inválido');
  }
}

/** Refresh token opaco (no es JWT): 48 bytes aleatorios en base64url. */
export function generateRefreshToken(): string {
  return randomBytes(48).toString('base64url');
}

/** En la base solo guardamos el hash SHA-256 del refresh token. */
export function hashRefreshToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function refreshTokenExpiry(from = new Date()): Date {
  return new Date(from.getTime() + REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000);
}

export function newTokenFamily(): string {
  return randomUUID();
}
