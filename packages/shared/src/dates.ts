// Fechas "de calendario" (sin hora) en formato YYYY-MM-DD.
// Siempre se calculan en la zona horaria de la app (America/Lima).
import { APP_TIMEZONE } from './constants';

/** Hoy en Lima, como YYYY-MM-DD. */
export function todayIso(timeZone: string = APP_TIMEZONE, now: Date = new Date()): string {
  // en-CA formatea como 2026-11-29
  return new Intl.DateTimeFormat('en-CA', { timeZone }).format(now);
}

/** Suma (o resta) días a una fecha YYYY-MM-DD. */
export function addDaysIso(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Días entre dos fechas YYYY-MM-DD (b - a). */
export function diffDaysIso(a: string, b: string): number {
  const ms = Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`);
  return Math.round(ms / 86_400_000);
}

/** Día ISO de la semana (1 = lunes ... 7 = domingo) de una fecha YYYY-MM-DD. */
export function isoWeekday(date: string): number {
  const day = new Date(`${date}T00:00:00Z`).getUTCDay();
  return day === 0 ? 7 : day;
}

/** Entero con punto de miles como en el plan: 2200 -> "2.200". */
export function formatInt(value: number): string {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/** "lun 29 nov" en español. */
export function formatShortDateEs(date: string): string {
  return new Intl.DateTimeFormat('es-PE', {
    timeZone: 'UTC',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(new Date(`${date}T00:00:00Z`));
}
