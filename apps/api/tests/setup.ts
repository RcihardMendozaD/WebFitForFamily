import { afterAll, beforeEach } from 'vitest';
import { prisma } from '../src/lib/prisma';

// Seguridad: jamás limpiar una base que no sea la de tests.
if (!process.env.DATABASE_URL?.includes('fitplan_test')) {
  throw new Error('Los tests solo pueden usar la base "fitplan_test"');
}

// Cada test empieza con la base vacía.
beforeEach(async () => {
  await prisma.$executeRawUnsafe('TRUNCATE TABLE "users" RESTART IDENTITY CASCADE');
});

afterAll(async () => {
  await prisma.$disconnect();
});
