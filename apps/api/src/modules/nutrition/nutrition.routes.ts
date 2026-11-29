import { Router } from 'express';
import { dayTypeOverrideSchema, foodEntrySchema, type DayType, type FoodEntryInput } from '@fitplan/shared';
import { authenticate } from '../../middleware/authenticate';
import { validateBody } from '../../middleware/validate';
import { parseDateParam, parseIdParam } from '../../lib/params';
import { nutritionService } from './nutrition.service';

export const nutritionRouter = Router();
nutritionRouter.use(authenticate);

const userId = (res: { locals: Record<string, unknown> }) => res.locals.userId as string;

// DELETE /api/v1/nutrition/entries/:id (va antes de /:date para que no se confunda)
nutritionRouter.delete('/entries/:id', async (req, res) => {
  await nutritionService.deleteEntry(userId(res), parseIdParam(req.params.id));
  res.status(204).send();
});

// GET /api/v1/nutrition/2026-11-30 -> objetivo, comidas, totales y suplementos del día
nutritionRouter.get('/:date', async (req, res) => {
  res.json(await nutritionService.getDay(userId(res), parseDateParam(req.params.date)));
});

// POST /api/v1/nutrition/:date/entries -> agrega una comida
nutritionRouter.post('/:date/entries', validateBody(foodEntrySchema), async (req, res) => {
  res
    .status(201)
    .json(
      await nutritionService.addEntry(
        userId(res),
        parseDateParam(req.params.date),
        req.body as Required<FoodEntryInput>,
      ),
    );
});

// PUT /api/v1/nutrition/:date/day-type  { "dayType": "REFEED" | null }
nutritionRouter.put('/:date/day-type', validateBody(dayTypeOverrideSchema), async (req, res) => {
  res.json(
    await nutritionService.setDayType(
      userId(res),
      parseDateParam(req.params.date),
      (req.body as { dayType: DayType | null }).dayType,
    ),
  );
});
