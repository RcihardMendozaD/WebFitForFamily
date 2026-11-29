import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/error-handler';
import { authRouter } from './modules/auth/auth.routes';
import { checksRouter } from './modules/checks/checks.routes';
import { healthRouter } from './modules/health/health.routes';
import { nutritionRouter } from './modules/nutrition/nutrition.routes';
import { planRouter } from './modules/plan/plan.routes';
import { progressRouter } from './modules/progress/progress.routes';
import { supplementsRouter } from './modules/supplements/supplements.routes';
import { workoutsRouter } from './modules/workouts/workouts.routes';

/** Crea la app de Express (separada de server.ts para poder testearla con Supertest). */
export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGINS,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Family-Code'],
    }),
  );
  app.use(express.json({ limit: '100kb' }));

  app.use('/api/v1/health', healthRouter);
  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/plan', planRouter);
  app.use('/api/v1/workouts', workoutsRouter);
  app.use('/api/v1/nutrition', nutritionRouter);
  app.use('/api/v1/supplements', supplementsRouter);
  app.use('/api/v1/progress', progressRouter);
  app.use('/api/v1/checks', checksRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
