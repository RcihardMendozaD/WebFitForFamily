// Conversión entre fechas YYYY-MM-DD (API) y columnas @db.Date (Prisma).
// Prisma representa un DATE como Date a medianoche UTC, así que usamos UTC en ambos sentidos.

/** Cualquier valor que Number() pueda convertir (Decimal de Prisma tiene toString/valueOf). */
type Decimal = { toString(): string };

export function toDbDate(isoDate: string): Date {
  return new Date(`${isoDate}T00:00:00Z`);
}

export function fromDbDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Decimal de Prisma -> number (o null). */
export function toNumber(value: Decimal | null | undefined): number | null {
  return value == null ? null : Number(value);
}
