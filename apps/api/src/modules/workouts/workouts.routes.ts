import { Router } from 'express';
import {
  blockDoneSchema,
  completeWorkoutSchema,
  upsertSetSchema,
  type CompleteWorkoutInput,
  type UpsertSetInput,
} from '@fitplan/shared';
import { authenticate } from '../../middleware/authenticate';
import { validateBody } from '../../middleware/validate';
import { parseDateParam, parseIdParam, parseIntParam } from '../../lib/params';
import { workoutsService } from './workouts.service';

export const workoutsRouter = Router();
workoutsRouter.use(authenticate);

const userId = (res: { locals: Record<string, unknown> }) => res.locals.userId as string;

// GET /api/v1/workouts?limit=30 -> historial de sesiones
workoutsRouter.get('/', async (req, res) => {
  const limit = req.query.limit === undefined ? 30 : parseIntParam(req.query.limit, 'limit', 1, 200);
  res.json(await workoutsService.history(userId(res), limit));
});

// GET /api/v1/workouts/2026-11-30 -> entreno del día + lo registrado + última vez
workoutsRouter.get('/:date', async (req, res) => {
  res.json(await workoutsService.getDay(userId(res), parseDateParam(req.params.date)));
});

// PUT /api/v1/workouts/:date/sets -> guarda una serie (peso, reps, hecha)
workoutsRouter.put('/:date/sets', validateBody(upsertSetSchema), async (req, res) => {
  const date = parseDateParam(req.params.date);
  res.json(await workoutsService.upsertSet(userId(res), date, req.body as UpsertSetInput));
});

// DELETE /api/v1/workouts/:date/sets/:exerciseId/:setNumber
workoutsRouter.delete('/:date/sets/:exerciseId/:setNumber', async (req, res) => {
  await workoutsService.deleteSet(
    userId(res),
    parseDateParam(req.params.date),
    parseIdParam(req.params.exerciseId, 'exerciseId'),
    parseIntParam(req.params.setNumber, 'setNumber', 1, 20),
  );
  res.status(204).send();
});

// PUT /api/v1/workouts/:date/blocks/:blockId -> marca caminata/HIIT como hecho
workoutsRouter.put('/:date/blocks/:blockId', validateBody(blockDoneSchema), async (req, res) => {
  res.json(
    await workoutsService.setBlockDone(
      userId(res),
      parseDateParam(req.params.date),
      parseIdParam(req.params.blockId, 'blockId'),
      (req.body as { done: boolean }).done,
    ),
  );
});

// PUT /api/v1/workouts/:date/complete -> marca la sesión como terminada (y notas)
workoutsRouter.put('/:date/complete', validateBody(completeWorkoutSchema), async (req, res) => {
  res.json(
    await workoutsService.complete(userId(res), parseDateParam(req.params.date), req.body as CompleteWorkoutInput),
  );
});
