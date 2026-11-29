// Progreso corporal: peso y medidas por fecha.
import {
  MEASUREMENT_FIELDS,
  type BodyMeasurementView,
  type MeasurementInput,
  type ProgressView,
} from '@fitplan/shared';
import { fromDbDate, toDbDate, toNumber } from '../../lib/dates';
import { notFound } from '../../lib/errors';
import { prisma } from '../../lib/prisma';

type MeasurementRow = NonNullable<Awaited<ReturnType<typeof prisma.bodyMeasurement.findFirst>>>;

function toView(row: MeasurementRow): BodyMeasurementView {
  return {
    date: fromDbDate(row.date),
    notes: row.notes,
    weightKg: toNumber(row.weightKg),
    waistCm: toNumber(row.waistCm),
    chestCm: toNumber(row.chestCm),
    hipCm: toNumber(row.hipCm),
    armCm: toNumber(row.armCm),
    thighCm: toNumber(row.thighCm),
    bodyFatPct: toNumber(row.bodyFatPct),
  };
}

export const progressService = {
  async get(userId: string): Promise<ProgressView> {
    const [rows, plan] = await Promise.all([
      prisma.bodyMeasurement.findMany({ where: { userId }, orderBy: { date: 'asc' } }),
      prisma.plan.findFirst({
        where: { userId, isActive: true },
        orderBy: { createdAt: 'desc' },
        select: { startDate: true },
      }),
    ]);
    const measurements = rows.map(toView);
    const weights = measurements.filter((m) => m.weightKg !== null);
    const startWeightKg = weights[0]?.weightKg ?? null;
    const currentWeightKg = weights.at(-1)?.weightKg ?? null;

    return {
      planStartDate: plan ? fromDbDate(plan.startDate) : null,
      measurements,
      summary: {
        startWeightKg,
        currentWeightKg,
        changeKg:
          startWeightKg !== null && currentWeightKg !== null
            ? Math.round((currentWeightKg - startWeightKg) * 100) / 100
            : null,
      },
    };
  },

  /** Crea o reemplaza las medidas de una fecha. */
  async upsert(userId: string, date: string, input: MeasurementInput): Promise<BodyMeasurementView> {
    const data = {
      notes: input.notes ?? null,
      ...Object.fromEntries(MEASUREMENT_FIELDS.map((field) => [field, input[field] ?? null])),
    };
    const row = await prisma.bodyMeasurement.upsert({
      where: { userId_date: { userId, date: toDbDate(date) } },
      update: data,
      create: { ...data, userId, date: toDbDate(date) },
    });
    return toView(row);
  },

  async remove(userId: string, date: string) {
    const { count } = await prisma.bodyMeasurement.deleteMany({ where: { userId, date: toDbDate(date) } });
    if (count === 0) throw notFound('No hay medidas en esa fecha');
  },
};
