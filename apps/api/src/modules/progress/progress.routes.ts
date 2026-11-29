import { Router } from 'express';
import { measurementSchema, type MeasurementInput } from '@fitplan/shared';
import { authenticate } from '../../middleware/authenticate';
import { validateBody } from '../../middleware/validate';
import { parseDateParam } from '../../lib/params';
import { progressService } from './progress.service';

export const progressRouter = Router();
progressRouter.use(authenticate);

const userId = (res: { locals: Record<string, unknown> }) => res.locals.userId as string;

// GET /api/v1/progress -> todas las medidas + resumen de peso
progressRouter.get('/', async (_req, res) => {
  res.json(await progressService.get(userId(res)));
});

// PUT /api/v1/progress/2026-11-30 -> guarda las medidas de ese día
progressRouter.put('/:date', validateBody(measurementSchema), async (req, res) => {
  res.json(await progressService.upsert(userId(res), parseDateParam(req.params.date), req.body as MeasurementInput));
});

progressRouter.delete('/:date', async (req, res) => {
  await progressService.remove(userId(res), parseDateParam(req.params.date));
  res.status(204).send();
});
