import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  loginSchema,
  profileLoginSchema,
  refreshSchema,
  registerSchema,
  type FamilyProfile,
} from '@fitplan/shared';
import { authService } from './auth.service';
import { prisma } from '../../lib/prisma';
import { env } from '../../config/env';
import { authenticate } from '../../middleware/authenticate';
import { validateBody } from '../../middleware/validate';
import { authController } from './auth.controller';

// Máximo 20 intentos cada 15 minutos por IP en login/registro (frena ataques de fuerza bruta).
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: () => env.NODE_ENV === 'test',
  message: {
    error: { code: 'TOO_MANY_REQUESTS', message: 'Demasiados intentos, espera unos minutos' },
  },
});

export const authRouter = Router();

authRouter.post('/register', authLimiter, validateBody(registerSchema), authController.register);
authRouter.post('/login', authLimiter, validateBody(loginSchema), authController.login);
authRouter.post('/refresh', validateBody(refreshSchema), authController.refresh);
// POST /api/v1/auth/profile-login { email } -> entra con un perfil de la familia, sin contraseña
authRouter.post('/profile-login', authLimiter, validateBody(profileLoginSchema), async (req, res) => {
  res.json(await authService.profileLogin((req.body as { email: string }).email));
});
authRouter.post('/logout', validateBody(refreshSchema), authController.logout);
authRouter.get('/me', authenticate, authController.me);

// GET /api/v1/auth/profiles -> perfiles de la familia para "¿Quién entrena hoy?" (público)
authRouter.get('/profiles', async (_req, res) => {
  const users = await prisma.user.findMany({
    where: { profileOrder: { not: null } },
    orderBy: { profileOrder: 'asc' },
    select: { name: true, email: true, avatarColor: true },
  });
  const profiles: FamilyProfile[] = users.map((u) => ({
    name: u.name,
    email: u.email,
    avatarColor: u.avatarColor ?? '#3DDC84',
  }));
  res.json(profiles);
});
