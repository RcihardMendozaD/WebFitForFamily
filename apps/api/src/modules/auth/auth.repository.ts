// Repositorio: la única capa que habla con la base de datos (Prisma).
// Prisma siempre usa consultas parametrizadas, así que no hay SQL injection.
import { prisma } from '../../lib/prisma';

export const userRepository = {
  findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  },

  findById(id: string) {
    return prisma.user.findUnique({ where: { id } });
  },

  create(data: { email: string; name: string; passwordHash: string }) {
    return prisma.user.create({ data });
  },
};

export const refreshTokenRepository = {
  create(data: { userId: string; tokenHash: string; family: string; expiresAt: Date }) {
    return prisma.refreshToken.create({ data });
  },

  findByHash(tokenHash: string) {
    return prisma.refreshToken.findUnique({ where: { tokenHash } });
  },

  /**
   * Revoca un token solo si todavía estaba activo.
   * Devuelve true si este llamado fue el que lo revocó (evita carreras).
   */
  async revokeIfActive(id: string): Promise<boolean> {
    const result = await prisma.refreshToken.updateMany({
      where: { id, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return result.count === 1;
  },

  revokeFamily(family: string) {
    return prisma.refreshToken.updateMany({
      where: { family, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  },
};
