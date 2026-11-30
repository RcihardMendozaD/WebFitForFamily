// Servicio del plan: calcula qué toca en una fecha (semana, fase, entreno y nutrición),
// y entrega el menú, la lista de compras y la guía del plan.
import {
  diffDaysIso,
  isoWeekday,
  setsForWeek,
  todayIso,
  type BlockView,
  type DayType,
  type GuideSection,
  type GuideView,
  type MealDayView,
  type OnboardingData,
  type MesocycleView,
  type PlanDayView,
  type PlanOverview,
  type PlanSummary,
  type PlanWeekView,
  type ShoppingItemView,
} from '@fitplan/shared';
import { fromDbDate, toDbDate, toNumber } from '../../lib/dates';
import { conflict, notFound } from '../../lib/errors';
import { prisma } from '../../lib/prisma';
import { buildPersonalProgram } from './personal-program';
import { createDefaultPlan } from './plan-template';
import { insertProgram } from './rmd-program';

const dayInclude = {
  blocks: {
    orderBy: { order: 'asc' as const },
    include: {
      exercises: {
        orderBy: { order: 'asc' as const },
        include: { prescriptions: { include: { mesocycle: { select: { order: true } } } } },
      },
    },
  },
};

function findActivePlan(userId: string) {
  return prisma.plan.findFirst({
    where: { userId, isActive: true },
    orderBy: { createdAt: 'desc' },
    include: {
      mesocycles: { orderBy: { order: 'asc' }, include: { nutritionTargets: true } },
      planWeeks: { orderBy: { week: 'asc' } },
    },
  });
}

async function requireActivePlan(userId: string) {
  const plan = await findActivePlan(userId);
  if (!plan) throw notFound('No tienes un plan activo');
  return plan;
}

type ActivePlan = NonNullable<Awaited<ReturnType<typeof findActivePlan>>>;
type DayRow = NonNullable<Awaited<ReturnType<typeof prisma.workoutDay.findFirst<{ include: typeof dayInclude }>>>>;
type BlockRow = DayRow['blocks'][number];

function toPlanSummary(plan: ActivePlan): PlanSummary {
  return { id: plan.id, name: plan.name, startDate: fromDbDate(plan.startDate), weeks: plan.weeks };
}

function toMesocycleView(m: ActivePlan['mesocycles'][number]): MesocycleView {
  return { id: m.id, order: m.order, name: m.name, startWeek: m.startWeek, endWeek: m.endWeek, notes: m.notes };
}

function toPlanWeekView(w: ActivePlan['planWeeks'][number]): PlanWeekView {
  return {
    week: w.week,
    phase: w.phase,
    setsLabel: w.setsLabel,
    baseSets: w.baseSets,
    boostedCount: w.boostedCount,
    rir: w.rir,
    focus: w.focus,
    stepsGoal: w.stepsGoal,
    zone2Min: w.zone2Min,
  };
}

function blockBase(block: BlockRow): Omit<BlockView, 'exercises'> {
  return {
    id: block.id,
    order: block.order,
    type: block.type,
    title: block.title,
    durationMin: block.durationMin,
    speedKmh: toNumber(block.speedKmh),
    targetHeartRate: block.targetHeartRate,
    rounds: block.rounds,
    workSeconds: block.workSeconds,
    restSeconds: block.restSeconds,
    notes: block.notes,
  };
}

/** Semana del plan (1..weeks) para una fecha, o null si está fuera del plan. */
export function weekOfPlan(plan: { startDate: Date; weeks: number }, date: string): number | null {
  const diff = diffDaysIso(fromDbDate(plan.startDate), date);
  if (diff < 0 || diff >= plan.weeks * 7) return null;
  return Math.floor(diff / 7) + 1;
}

export const planService = {
  /** Crea el plan base de 12 semanas si el usuario no tiene uno activo. */
  async createDefault(userId: string): Promise<PlanOverview> {
    if (await findActivePlan(userId)) throw conflict('Ya tienes un plan activo');
    await createDefaultPlan(prisma, userId);
    return this.getOverview(userId);
  },

  /** Crea el plan personalizado a partir del perfil que llenó la persona (409 si ya tiene plan). */
  async createPersonalized(userId: string, data: OnboardingData): Promise<PlanOverview> {
    if (await findActivePlan(userId)) throw conflict('Ya tienes un plan activo');
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { name: true } });
    if (!user) throw notFound('Usuario no encontrado');
    await insertProgram(prisma, userId, buildPersonalProgram(user.name, data, todayIso()));
    return this.getOverview(userId);
  },

  /** Plan completo para la vista "Entreno" (todas las semanas y fases). */
  async getOverview(userId: string): Promise<PlanOverview> {
    const plan = await requireActivePlan(userId);
    const days = await prisma.workoutDay.findMany({
      where: { planId: plan.id },
      orderBy: { weekday: 'asc' },
      include: dayInclude,
    });

    return {
      plan: toPlanSummary(plan),
      currentWeek: weekOfPlan(plan, todayIso()),
      weeks: plan.planWeeks.map(toPlanWeekView),
      mesocycles: plan.mesocycles.map((m) => ({
        ...toMesocycleView(m),
        nutritionTargets: m.nutritionTargets.map((t) => ({
          dayType: t.dayType,
          calories: t.calories,
          proteinG: t.proteinG,
          carbsG: t.carbsG,
          fatG: t.fatG,
        })),
      })),
      days: days.map((day) => ({
        id: day.id,
        weekday: day.weekday,
        title: day.title,
        variant: day.variant,
        dayType: day.dayType,
        notes: day.notes,
        blocks: day.blocks.map((block) => ({
          ...blockBase(block),
          exercises: block.exercises.map((exercise) => ({
            id: exercise.id,
            order: exercise.order,
            name: exercise.name,
            restSeconds: exercise.restSeconds,
            restLabel: exercise.restLabel,
            tempo: exercise.tempo,
            alternative: exercise.alternative,
            notes: exercise.notes,
            prescriptions: exercise.prescriptions
              .map((p) => ({ mesocycleOrder: p.mesocycle.order, sets: p.sets, reps: p.reps }))
              .sort((a, b) => a.mesocycleOrder - b.mesocycleOrder),
          })),
        })),
      })),
    };
  },

  /** Lo que toca en una fecha concreta. Funciona aunque el usuario no tenga plan. */
  async getDay(userId: string, date: string): Promise<PlanDayView> {
    const weekday = isoWeekday(date);
    const [plan, override] = await Promise.all([
      findActivePlan(userId),
      prisma.daySetting.findUnique({ where: { userId_date: { userId, date: toDbDate(date) } } }),
    ]);

    if (!plan) {
      return {
        date,
        weekday,
        plan: null,
        week: null,
        planWeek: null,
        mesocycle: null,
        dayType: override?.dayType ?? 'REST',
        dayTypeOverridden: !!override,
        workoutDay: null,
        nutritionTarget: null,
      };
    }

    const week = weekOfPlan(plan, date);
    const planWeekRow = week === null ? undefined : plan.planWeeks.find((w) => w.week === week);
    const planWeek = planWeekRow ? toPlanWeekView(planWeekRow) : null;
    const mesocycle =
      week === null ? null : plan.mesocycles.find((m) => week >= m.startWeek && week <= m.endWeek) ?? null;

    const day = await prisma.workoutDay.findUnique({
      where: { planId_weekday: { planId: plan.id, weekday } },
      include: dayInclude,
    });

    const dayType: DayType = override?.dayType ?? day?.dayType ?? 'REST';
    // Para la nutrición, antes de empezar usamos la primera fase y después de terminar la última
    // (así el objetivo del día existe aunque la fecha esté fuera de las 12 semanas).
    const startIso = fromDbDate(plan.startDate);
    const nutritionMeso = mesocycle ?? (date < startIso ? plan.mesocycles[0] : plan.mesocycles.at(-1)) ?? null;
    const target = nutritionMeso?.nutritionTargets.find((t) => t.dayType === dayType) ?? null;

    const blocks: BlockView[] =
      day?.blocks.map((block) => ({
        ...blockBase(block),
        exercises: block.exercises.map((exercise) => {
          const prescription = mesocycle
            ? exercise.prescriptions.find((p) => p.mesocycleId === mesocycle.id)
            : undefined;
          return {
            id: exercise.id,
            order: exercise.order,
            name: exercise.name,
            restSeconds: exercise.restSeconds,
            restLabel: exercise.restLabel,
            tempo: exercise.tempo,
            alternative: exercise.alternative,
            notes: exercise.notes,
            sets: prescription ? setsForWeek(prescription.sets, exercise.order, planWeek) : null,
            reps: prescription?.reps ?? null,
          };
        }),
      })) ?? [];

    return {
      date,
      weekday,
      plan: toPlanSummary(plan),
      week,
      planWeek,
      mesocycle: mesocycle ? toMesocycleView(mesocycle) : null,
      dayType,
      dayTypeOverridden: !!override,
      workoutDay: day
        ? {
            id: day.id,
            weekday: day.weekday,
            title: day.title,
            variant: day.variant,
            dayType: day.dayType,
            notes: day.notes,
            blocks,
          }
        : null,
      nutritionTarget: target
        ? { calories: target.calories, proteinG: target.proteinG, carbsG: target.carbsG, fatG: target.fatG }
        : null,
    };
  },

  /** Menú de los 7 días (vacío si el plan no trae menú). */
  async getMeals(userId: string): Promise<MealDayView[]> {
    const plan = await requireActivePlan(userId);
    const days = await prisma.mealDay.findMany({
      where: { planId: plan.id },
      orderBy: { weekday: 'asc' },
      include: { meals: { orderBy: { order: 'asc' } } },
    });
    return days.map((d) => ({
      weekday: d.weekday,
      label: d.label,
      dayType: d.dayType,
      calories: d.calories,
      proteinG: d.proteinG,
      meals: d.meals.map((m) => ({ order: m.order, name: m.name, time: m.time, description: m.description })),
    }));
  },

  async getShopping(userId: string): Promise<ShoppingItemView[]> {
    const plan = await requireActivePlan(userId);
    const items = await prisma.shoppingItem.findMany({ where: { planId: plan.id }, orderBy: { order: 'asc' } });
    return items.map((i) => ({
      id: i.id,
      order: i.order,
      category: i.category,
      name: i.name,
      weeklyQty: i.weeklyQty,
      monthlyQty: i.monthlyQty,
      perishable: i.perishable,
    }));
  },

  async getGuide(userId: string): Promise<GuideView> {
    const plan = await requireActivePlan(userId);
    return { planName: plan.name, sections: (plan.guide as GuideSection[] | null) ?? [] };
  },
};
