// Checklists genéricos: comidas hechas, productos comprados, próximos pasos...
// Cada marca es una clave de texto por usuario (ej. "shop:week:2026-11-30:<itemId>").
import { Router } from 'express';
import { checkmarkKeySchema, setCheckmarkSchema, type SetCheckmarkInput } from '@fitplan/shared';
import { AppError } from '../../lib/errors';
import { prisma } from '../../lib/prisma';
import { authenticate } from '../../middleware/authenticate';
import { validateBody } from '../../middleware/validate';

export const checksRouter = Router();
checksRouter.use(authenticate);

const userId = (res: { locals: Record<string, unknown> }) => res.locals.userId as string;

function parsePrefix(value: unknown): string {
  const result = checkmarkKeySchema.safeParse(value);
  if (!result.success) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Prefijo inválido', [{ field: 'prefix', message: 'Requerido' }]);
  }
  return result.data;
}

// GET /api/v1/checks?prefix=shop:week:2026-11-30 -> ["shop:week:2026-11-30:...", ...]
checksRouter.get('/', async (req, res) => {
  const prefix = parsePrefix(req.query.prefix);
  const rows = await prisma.checkmark.findMany({
    where: { userId: userId(res), key: { startsWith: prefix } },
    select: { key: true },
    orderBy: { key: 'asc' },
  });
  res.json(rows.map((r) => r.key));
});

// PUT /api/v1/checks { key, checked }
checksRouter.put('/', validateBody(setCheckmarkSchema), async (req, res) => {
  const { key, checked } = req.body as SetCheckmarkInput;
  if (checked) {
    await prisma.checkmark.upsert({
      where: { userId_key: { userId: userId(res), key } },
      update: {},
      create: { userId: userId(res), key },
    });
  } else {
    await prisma.checkmark.deleteMany({ where: { userId: userId(res), key } });
  }
  res.json({ key, checked });
});

// DELETE /api/v1/checks?prefix=... -> desmarca todo lo que empiece así (ej. reiniciar la lista)
checksRouter.delete('/', async (req, res) => {
  const prefix = parsePrefix(req.query.prefix);
  await prisma.checkmark.deleteMany({ where: { userId: userId(res), key: { startsWith: prefix } } });
  res.status(204).send();
});
