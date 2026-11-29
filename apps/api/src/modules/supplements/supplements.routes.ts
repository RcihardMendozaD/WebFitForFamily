import { Router } from 'express';
import {
  supplementSchema,
  supplementTakenSchema,
  updateSupplementSchema,
  type SupplementInput,
  type UpdateSupplementInput,
} from '@fitplan/shared';
import { authenticate } from '../../middleware/authenticate';
import { validateBody } from '../../middleware/validate';
import { parseDateParam, parseIdParam } from '../../lib/params';
import { supplementsService } from './supplements.service';

export const supplementsRouter = Router();
supplementsRouter.use(authenticate);

const userId = (res: { locals: Record<string, unknown> }) => res.locals.userId as string;

supplementsRouter.get('/', async (_req, res) => {
  res.json(await supplementsService.list(userId(res)));
});

supplementsRouter.post('/', validateBody(supplementSchema), async (req, res) => {
  res.status(201).json(await supplementsService.create(userId(res), req.body as SupplementInput));
});

supplementsRouter.patch('/:id', validateBody(updateSupplementSchema), async (req, res) => {
  res.json(
    await supplementsService.update(userId(res), parseIdParam(req.params.id), req.body as UpdateSupplementInput),
  );
});

supplementsRouter.delete('/:id', async (req, res) => {
  await supplementsService.remove(userId(res), parseIdParam(req.params.id));
  res.status(204).send();
});

// PUT /api/v1/supplements/:id/taken/2026-11-30  { "taken": true }
supplementsRouter.put('/:id/taken/:date', validateBody(supplementTakenSchema), async (req, res) => {
  res.json(
    await supplementsService.setTaken(
      userId(res),
      parseIdParam(req.params.id),
      parseDateParam(req.params.date),
      (req.body as { taken: boolean }).taken,
    ),
  );
});
