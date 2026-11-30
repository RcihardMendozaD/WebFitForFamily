import { addDaysIso, isoWeekday, todayIso, type PlanOverview, type WorkoutHistoryItem } from '@fitplan/shared';
import { colors } from '@/theme';

export type DayStatus = 'done' | 'partial' | 'missed' | 'today' | 'upcoming' | 'rest';

export const STATUS_INFO: Record<DayStatus, { label: string; icon: string; color: string }> = {
  done: { label: 'Rutina completada', icon: '✓', color: colors.primary },
  partial: { label: 'En progreso', icon: '◐', color: colors.warning },
  missed: { label: 'No entrenó', icon: '✗', color: colors.danger },
  today: { label: 'Pendiente hoy', icon: '•', color: colors.focus },
  upcoming: { label: 'Próximo', icon: '·', color: colors.textMuted },
  rest: { label: 'Descanso', icon: '☾', color: colors.textMuted },
};

export interface DayState {
  weekday: number;
  date: string;
  title: string;
  status: DayStatus;
}

/** Un día "de descanso" es el que solo tiene movilidad (ej. domingo: solo pasos). */
function isRestDay(day: PlanOverview['days'][number] | undefined) {
  return !day || day.blocks.every((b) => b.type === 'MOBILITY');
}

/**
 * Lunes de la semana del plan indicada. Sin semana: la semana actual, o la semana 1
 * si el plan todavía no empezó.
 */
export function mondayFor(plan: PlanOverview, week?: number | null): string {
  if (week) return addDaysIso(plan.plan.startDate, (week - 1) * 7);
  const today = todayIso();
  if (today < plan.plan.startDate) return plan.plan.startDate;
  return addDaysIso(today, -(isoWeekday(today) - 1));
}

/** Estado de los 7 días de una semana según lo registrado. */
export function weekStates(plan: PlanOverview, monday: string, history: WorkoutHistoryItem[] = []): DayState[] {
  const today = todayIso();
  const planEnd = addDaysIso(plan.plan.startDate, plan.plan.weeks * 7 - 1);
  return Array.from({ length: 7 }, (_, i) => {
    const weekday = i + 1;
    const date = addDaysIso(monday, i);
    const day = plan.days.find((d) => d.weekday === weekday);
    const session = history.find((h) => h.date === date);
    let status: DayStatus;
    if (session?.completedAt) status = 'done';
    else if (session && (session.setsDone > 0 || session.blocksDone > 0)) status = 'partial';
    else if (isRestDay(day)) status = 'rest';
    // Antes de empezar o después de terminar el plan no cuenta como falta.
    else if (date < plan.plan.startDate || date > planEnd) status = 'upcoming';
    else if (date < today) status = 'missed';
    else if (date === today) status = 'today';
    else status = 'upcoming';
    return { weekday, date, title: day?.title ?? 'Descanso', status };
  });
}
