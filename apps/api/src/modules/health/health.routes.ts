import { Router } from 'express';
import { prisma } from '../../lib/prisma';

export const healthRouter = Router();

// GET /api/v1/health -> comprueba que la API y la base de datos respondan.
healthRouter.get('/', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', db: 'ok', time: new Date().toISOString() });
  } catch {
    res.status(503).json({ status: 'degraded', db: 'down', time: new Date().toISOString() });
  }
});
