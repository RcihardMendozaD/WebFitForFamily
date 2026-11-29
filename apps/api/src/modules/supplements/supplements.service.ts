import type {
  SupplementDayItem,
  SupplementInput,
  SupplementView,
  UpdateSupplementInput,
} from '@fitplan/shared';
import { toDbDate } from '../../lib/dates';
import { notFound } from '../../lib/errors';
import { prisma } from '../../lib/prisma';

type SupplementRow = {
  id: string;
  name: string;
  dose: string;
  timeOfDay: string;
  notes: string | null;
  isActive: boolean;
};

function toView(row: SupplementRow): SupplementView {
  return {
    id: row.id,
    name: row.name,
    dose: row.dose,
    timeOfDay: row.timeOfDay,
    notes: row.notes,
    isActive: row.isActive,
  };
}

async function findOwned(userId: string, id: string) {
  const supplement = await prisma.supplement.findFirst({ where: { id, userId } });
  if (!supplement) throw notFound('Suplemento no encontrado');
  return supplement;
}

export const supplementsService = {
  async list(userId: string): Promise<SupplementView[]> {
    const rows = await prisma.supplement.findMany({
      where: { userId },
      orderBy: [{ isActive: 'desc' }, { timeOfDay: 'asc' }, { name: 'asc' }],
    });
    return rows.map(toView);
  },

  async create(userId: string, input: SupplementInput): Promise<SupplementView> {
    const row = await prisma.supplement.create({
      data: { userId, name: input.name, dose: input.dose, timeOfDay: input.timeOfDay, notes: input.notes ?? null },
    });
    return toView(row);
  },

  async update(userId: string, id: string, input: UpdateSupplementInput): Promise<SupplementView> {
    await findOwned(userId, id);
    const row = await prisma.supplement.update({ where: { id }, data: input });
    return toView(row);
  },

  async remove(userId: string, id: string) {
    await findOwned(userId, id);
    await prisma.supplement.delete({ where: { id } });
  },

  async setTaken(userId: string, id: string, date: string, taken: boolean) {
    await findOwned(userId, id);
    if (taken) {
      await prisma.supplementLog.upsert({
        where: { supplementId_date: { supplementId: id, date: toDbDate(date) } },
        update: {},
        create: { userId, supplementId: id, date: toDbDate(date) },
      });
    } else {
      await prisma.supplementLog.deleteMany({ where: { supplementId: id, date: toDbDate(date) } });
    }
    return { id, date, taken };
  },

  /** Suplementos activos con su estado (tomado / pendiente) en una fecha. */
  async forDay(userId: string, date: string): Promise<SupplementDayItem[]> {
    const rows = await prisma.supplement.findMany({
      where: { userId, isActive: true },
      orderBy: [{ timeOfDay: 'asc' }, { name: 'asc' }],
      include: { logs: { where: { date: toDbDate(date) }, select: { id: true } } },
    });
    return rows.map((row) => ({ ...toView(row), taken: row.logs.length > 0 }));
  },
};
