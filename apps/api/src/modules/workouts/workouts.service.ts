// Registro de entrenamientos: series hechas (peso y reps), bloques de cardio y sesión completada.
import type {
  CompleteWorkoutInput,
  SetLogView,
  UpsertSetInput,
  WorkoutHistoryItem,
  WorkoutSessionView,
} from '@fitplan/shared';
import { fromDbDate, toDbDate, toNumber } from '../../lib/dates';
import { AppError, notFound } from '../../lib/errors';
import { prisma } from '../../lib/prisma';
import { planService } from '../plan/plan.service';

type SetRow = { exerciseId: string; setNumber: number; weightKg: unknown; reps: number | null; done: boolean };

function toSetView(row: SetRow): SetLogView {
  return {
    exerciseId: row.exerciseId,
    setNumber: row.setNumber,
    weightKg: toNumber(row.weightKg as never),
    reps: row.reps,
    done: row.done,
  };
}

/** Crea la sesión del día si todavía no existe (enlazada al día del plan). */
async function ensureSession(userId: string, date: string) {
  const day = await planService.getDay(userId, date);
  const session = await prisma.workoutSession.upsert({
    where: { userId_date: { userId, date: toDbDate(date) } },
    update: {},
    create: {
      userId,
      date: toDbDate(date),
      planId: day.plan?.id ?? null,
      workoutDayId: day.workoutDay?.id ?? null,
    },
  });
  return { session, day };
}

/** El ejercicio o bloque debe ser del plan del usuario (no se puede registrar en planes ajenos). */
async function assertExerciseOwned(userId: string, exerciseId: string) {
  const exercise = await prisma.exercise.findFirst({
    where: { id: exerciseId, block: { workoutDay: { plan: { userId } } } },
    select: { id: true },
  });
  if (!exercise) throw notFound('Ejercicio no encontrado');
}

async function assertBlockOwned(userId: string, blockId: string) {
  const block = await prisma.block.findFirst({
    where: { id: blockId, workoutDay: { plan: { userId } } },
    select: { id: true, type: true },
  });
  if (!block) throw notFound('Bloque no encontrado');
  if (block.type === 'WEIGHTS') {
    throw new AppError(400, 'VALIDATION_ERROR', 'Los bloques de pesas se registran por series');
  }
}

export const workoutsService = {
  async getDay(userId: string, date: string): Promise<WorkoutSessionView> {
    const [day, session] = await Promise.all([
      planService.getDay(userId, date),
      prisma.workoutSession.findUnique({
        where: { userId_date: { userId, date: toDbDate(date) } },
        include: { sets: { orderBy: [{ exerciseId: 'asc' }, { setNumber: 'asc' }] }, blocks: true },
      }),
    ]);

    const exerciseIds = day.workoutDay?.blocks.flatMap((b) => b.exercises.map((e) => e.id)) ?? [];

    // Última sesión anterior de cada ejercicio (para sugerir el peso).
    const previousRows = exerciseIds.length
      ? await prisma.setLog.findMany({
          where: {
            exerciseId: { in: exerciseIds },
            session: { userId, date: { lt: toDbDate(date) } },
            OR: [{ weightKg: { not: null } }, { reps: { not: null } }],
          },
          orderBy: [{ session: { date: 'desc' } }, { setNumber: 'asc' }],
          include: { session: { select: { date: true } } },
          take: 500,
        })
      : [];

    const previous: WorkoutSessionView['previous'] = {};
    for (const row of previousRows) {
      const rowDate = fromDbDate(row.session.date);
      const entry = previous[row.exerciseId];
      if (!entry) {
        previous[row.exerciseId] = { date: rowDate, sets: [] };
      } else if (entry.date !== rowDate) {
        continue; // solo nos interesa la sesión más reciente
      }
      const { exerciseId: _ignored, ...set } = toSetView(row);
      previous[row.exerciseId]!.sets.push(set);
    }

    return {
      date,
      day,
      session: session
        ? { id: session.id, completedAt: session.completedAt?.toISOString() ?? null, notes: session.notes }
        : null,
      sets: session?.sets.map(toSetView) ?? [],
      doneBlockIds: session?.blocks.map((b) => b.blockId) ?? [],
      previous,
    };
  },

  async upsertSet(userId: string, date: string, input: UpsertSetInput) {
    await assertExerciseOwned(userId, input.exerciseId);
    const { session } = await ensureSession(userId, date);
    const data = {
      weightKg: input.weightKg ?? null,
      reps: input.reps ?? null,
      done: input.done ?? true,
    };
    const row = await prisma.setLog.upsert({
      where: {
        sessionId_exerciseId_setNumber: {
          sessionId: session.id,
          exerciseId: input.exerciseId,
          setNumber: input.setNumber,
        },
      },
      update: data,
      create: { ...data, sessionId: session.id, exerciseId: input.exerciseId, setNumber: input.setNumber },
    });
    return toSetView(row);
  },

  async deleteSet(userId: string, date: string, exerciseId: string, setNumber: number) {
    await prisma.setLog.deleteMany({
      where: { exerciseId, setNumber, session: { userId, date: toDbDate(date) } },
    });
  },

  async setBlockDone(userId: string, date: string, blockId: string, done: boolean) {
    await assertBlockOwned(userId, blockId);
    const { session } = await ensureSession(userId, date);
    if (done) {
      await prisma.blockLog.upsert({
        where: { sessionId_blockId: { sessionId: session.id, blockId } },
        update: {},
        create: { sessionId: session.id, blockId },
      });
    } else {
      await prisma.blockLog.deleteMany({ where: { sessionId: session.id, blockId } });
    }
    return { blockId, done };
  },

  async complete(userId: string, date: string, input: CompleteWorkoutInput) {
    const { session } = await ensureSession(userId, date);
    const updated = await prisma.workoutSession.update({
      where: { id: session.id },
      data: {
        completedAt: input.completed ? (session.completedAt ?? new Date()) : null,
        ...(input.notes !== undefined ? { notes: input.notes || null } : {}),
      },
    });
    return {
      id: updated.id,
      completedAt: updated.completedAt?.toISOString() ?? null,
      notes: updated.notes,
    };
  },

  async history(userId: string, limit: number): Promise<WorkoutHistoryItem[]> {
    const sessions = await prisma.workoutSession.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
      take: limit,
      include: {
        workoutDay: { select: { title: true } },
        sets: { where: { done: true }, select: { weightKg: true, reps: true } },
        _count: { select: { blocks: true } },
      },
    });

    return sessions
      .filter((s) => s.completedAt || s.sets.length > 0 || s._count.blocks > 0)
      .map((s) => ({
        date: fromDbDate(s.date),
        title: s.workoutDay?.title ?? null,
        completedAt: s.completedAt?.toISOString() ?? null,
        setsDone: s.sets.length,
        volumeKg: Math.round(
          s.sets.reduce((sum, set) => sum + (toNumber(set.weightKg) ?? 0) * (set.reps ?? 0), 0),
        ),
        blocksDone: s._count.blocks,
      }));
  },
};
