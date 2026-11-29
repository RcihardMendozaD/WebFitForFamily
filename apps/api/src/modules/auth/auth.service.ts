import { compare, hash, hashSync } from 'bcryptjs';
import {
  ACCESS_TOKEN_TTL_SECONDS,
  type AuthResponse,
  type AuthTokens,
  type PublicUser,
} from '@fitplan/shared';
import { env } from '../../config/env';
import { conflict, notFound, unauthorized } from '../../lib/errors';
import type { User } from '../../generated/prisma/client';
import { refreshTokenRepository, userRepository } from './auth.repository';
import {
  generateRefreshToken,
  hashRefreshToken,
  newTokenFamily,
  refreshTokenExpiry,
  signAccessToken,
} from './token.service';

// Costo de bcrypt: 12 en desarrollo/producción; 4 en tests para que sean rápidos.
const BCRYPT_ROUNDS = env.NODE_ENV === 'test' ? 4 : 12;

// Hash ficticio para comparar cuando el correo no existe: así el login tarda
// lo mismo exista o no el usuario (evita adivinar correos por el tiempo de respuesta).
const DUMMY_HASH = hashSync('fitplan-dummy-password', BCRYPT_ROUNDS);

/** Convierte el usuario de la base en el que se devuelve al cliente (sin hash). */
export function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    timezone: user.timezone,
    avatarColor: user.avatarColor,
    createdAt: user.createdAt.toISOString(),
  };
}

async function issueTokens(userId: string, family = newTokenFamily()): Promise<AuthTokens> {
  const refreshToken = generateRefreshToken();
  await refreshTokenRepository.create({
    userId,
    tokenHash: hashRefreshToken(refreshToken),
    family,
    expiresAt: refreshTokenExpiry(),
  });
  return {
    accessToken: signAccessToken(userId),
    refreshToken,
    expiresIn: ACCESS_TOKEN_TTL_SECONDS,
  };
}

export const authService = {
  async register(input: { name: string; email: string; password: string }): Promise<AuthResponse> {
    const existing = await userRepository.findByEmail(input.email);
    if (existing) {
      throw conflict('Ya existe una cuenta con ese correo');
    }
    const passwordHash = await hash(input.password, BCRYPT_ROUNDS);
    const user = await userRepository.create({
      email: input.email,
      name: input.name,
      passwordHash,
    });
    const tokens = await issueTokens(user.id);
    return { user: toPublicUser(user), ...tokens };
  },

  async login(input: { email: string; password: string }): Promise<AuthResponse> {
    const user = await userRepository.findByEmail(input.email);
    const passwordOk = await compare(input.password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !passwordOk) {
      // Mismo mensaje en ambos casos: no revelamos si el correo existe.
      throw unauthorized('Correo o contraseña incorrectos');
    }
    const tokens = await issueTokens(user.id);
    return { user: toPublicUser(user), ...tokens };
  },

  /**
   * Entrada sin contraseña para los perfiles de la familia ("¿Quién entrena hoy?").
   * Solo funciona con usuarios marcados como perfil (profile_order); el resto sigue con contraseña.
   */
  async profileLogin(email: string): Promise<AuthResponse> {
    const user = await userRepository.findByEmail(email);
    if (!user || user.profileOrder === null) {
      throw unauthorized('Ese perfil no existe');
    }
    const tokens = await issueTokens(user.id);
    return { user: toPublicUser(user), ...tokens };
  },

  /**
   * Rotación de refresh tokens: cada uso entrega un token nuevo y revoca el anterior.
   * Si alguien reutiliza un token ya revocado (posible robo), se revoca toda la familia.
   */
  async refresh(refreshToken: string): Promise<AuthTokens> {
    const stored = await refreshTokenRepository.findByHash(hashRefreshToken(refreshToken));
    if (!stored) {
      throw unauthorized('Refresh token inválido');
    }
    if (stored.revokedAt) {
      await refreshTokenRepository.revokeFamily(stored.family);
      throw unauthorized('Refresh token reutilizado; inicia sesión de nuevo');
    }
    if (stored.expiresAt.getTime() <= Date.now()) {
      throw unauthorized('Refresh token vencido; inicia sesión de nuevo');
    }
    const revokedNow = await refreshTokenRepository.revokeIfActive(stored.id);
    if (!revokedNow) {
      // Otro request lo usó al mismo tiempo: lo tratamos como reutilización.
      await refreshTokenRepository.revokeFamily(stored.family);
      throw unauthorized('Refresh token reutilizado; inicia sesión de nuevo');
    }
    return issueTokens(stored.userId, stored.family);
  },

  /** Cierra la sesión del dispositivo: revoca la familia del refresh token. */
  async logout(refreshToken: string): Promise<void> {
    const stored = await refreshTokenRepository.findByHash(hashRefreshToken(refreshToken));
    if (stored) {
      await refreshTokenRepository.revokeFamily(stored.family);
    }
  },

  async me(userId: string): Promise<PublicUser> {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw notFound('Usuario no encontrado');
    }
    return toPublicUser(user);
  },
};
