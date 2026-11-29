// Nutrición diaria: objetivo según mesociclo y tipo de día, comidas registradas y suplementos.
import type { DayType, FoodEntryInput, FoodEntryView, NutritionDayView } from '@fitplan/shared';
import { fromDbDate, toDbDate } from '../../lib/dates';
import { notFound } from '../../lib/errors';
import { prisma } from '../../lib/prisma';
import { planService } from '../plan/plan.service';
import { supplementsService } from '../supplements/supplements.service';

type FoodRow = {
  id: string;
  date: Date;
  name: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  createdAt: Date;
};

function toEntryView(row: FoodRow): FoodEntryView {
  return {
    id: row.id,
    date: fromDbDate(row.date),
    name: row.name,
    calories: row.calories,
    proteinG: row.proteinG,
    carbsG: row.carbsG,
    fatG: row.fatG,
    createdAt: row.createdAt.toISOString(),
  };
}

export const nutritionService = {
  async getDay(userId: string, date: string): Promise<NutritionDayView> {
    const [day, rows, supplements] = await Promise.all([
      planService.getDay(userId, date),
      prisma.foodEntry.findMany({
        where: { userId, date: toDbDate(date) },
        orderBy: { createdAt: 'asc' },
      }),
      supplementsService.forDay(userId, date),
    ]);

    const entries = rows.map(toEntryView);
    const totals = entries.reduce(
      (sum, e) => ({
        calories: sum.calories + e.calories,
        proteinG: sum.proteinG + e.proteinG,
        carbsG: sum.carbsG + e.carbsG,
        fatG: sum.fatG + e.fatG,
      }),
      { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 },
    );

    return {
      date,
      dayType: day.dayType,
      dayTypeOverridden: day.dayTypeOverridden,
      mesocycleName: day.mesocycle?.name ?? null,
      target: day.nutritionTarget,
      totals,
      entries,
      supplements,
    };
  },

  async addEntry(userId: string, date: string, input: Required<FoodEntryInput>): Promise<FoodEntryView> {
    const row = await prisma.foodEntry.create({ data: { ...input, userId, date: toDbDate(date) } });
    return toEntryView(row);
  },

  async deleteEntry(userId: string, id: string) {
    const { count } = await prisma.foodEntry.deleteMany({ where: { id, userId } });
    if (count === 0) throw notFound('Comida no encontrada');
  },

  /** Cambia el tipo de día (pesas / descanso / recarga) de una fecha. null = el del plan. */
  async setDayType(userId: string, date: string, dayType: DayType | null) {
    if (dayType === null) {
      await prisma.daySetting.deleteMany({ where: { userId, date: toDbDate(date) } });
    } else {
      await prisma.daySetting.upsert({
        where: { userId_date: { userId, date: toDbDate(date) } },
        update: { dayType },
        create: { userId, date: toDbDate(date), dayType },
      });
    }
    return this.getDay(userId, date);
  },
};
