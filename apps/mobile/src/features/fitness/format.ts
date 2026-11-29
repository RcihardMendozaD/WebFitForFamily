import type { BlockView } from '@fitplan/shared';

/** "1,5" o "1.5" -> 1.5 ; "" -> null ; texto inválido -> NaN */
export function parseNumberInput(text: string): number | null {
  const clean = text.trim().replace(',', '.');
  if (clean === '') return null;
  return Number(clean);
}

export function formatNumber(value: number | null | undefined, decimals = 1): string {
  if (value == null) return '—';
  return Number.isInteger(value) ? String(value) : value.toFixed(decimals);
}

export function formatSeconds(seconds: number): string {
  if (seconds < 60) return `${seconds} s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s ? `${m} min ${s} s` : `${m} min`;
}

/** Resumen en una línea de un bloque de caminata o HIIT. */
const BLOCK_DEFAULT_TITLES: Record<string, string> = {
  WARMUP: 'Calentamiento',
  CARDIO: 'Cardio',
  MOBILITY: 'Movilidad',
};

export const BLOCK_EMOJI: Record<string, string> = {
  WALK: '🚶',
  WARMUP: '🔥',
  CARDIO: '🚴',
  MOBILITY: '🧘',
  HIIT: '⚡',
  WEIGHTS: '🏋️',
};

export function describeCardioBlock(block: Omit<BlockView, 'exercises'>): { title: string; detail: string } {
  if (block.type === 'WARMUP' || block.type === 'CARDIO' || block.type === 'MOBILITY') {
    return {
      title: block.title ?? BLOCK_DEFAULT_TITLES[block.type]!,
      detail: block.notes ?? (block.durationMin ? `${block.durationMin} min` : ''),
    };
  }
  if (block.type === 'WALK') {
    const parts = [
      block.durationMin ? `${block.durationMin} min` : null,
      block.speedKmh ? `${formatNumber(block.speedKmh)} km/h` : null,
      block.targetHeartRate ? `FC ~${block.targetHeartRate}` : null,
    ].filter(Boolean);
    return { title: block.notes ?? 'Caminata', detail: parts.join(' · ') };
  }
  const parts = [
    block.rounds ? `${block.rounds} rondas` : null,
    block.workSeconds ? `${block.workSeconds} s fuerte` : null,
    block.restSeconds ? `${block.restSeconds} s suave` : null,
  ].filter(Boolean);
  return { title: `HIIT${block.notes ? ` · ${block.notes}` : ''}`, detail: parts.join(' / ') };
}
