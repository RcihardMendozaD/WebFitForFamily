import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { loginSchema, refreshSchema, registerSchema } from '@fitplan/shared';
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
authRouter.post('/logout', validateBody(refreshSchema), authController.logout);
authRouter.get('/me', authenticate, authController.me);
