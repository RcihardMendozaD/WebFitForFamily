import { readFileSync } from 'node:fs';
import { parse } from 'dotenv';
import { defineConfig } from 'vitest/config';

// Cargamos las variables de .env.test para que los tests usen la base "fitplan_test".
const testEnv = parse(readFileSync(new URL('./.env.test', import.meta.url)));
// Permite apuntar a otra base de tests sin editar .env.test (ej. Postgres local en otro puerto).
if (process.env.TEST_DATABASE_URL) testEnv.DATABASE_URL = process.env.TEST_DATABASE_URL;

export default defineConfig({
  test: {
    environment: 'node',
    env: testEnv,
    globalSetup: ['./tests/global-setup.ts'],
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.ts'],
    // Todos los tests comparten la misma base de datos: se ejecutan de uno en uno.
    fileParallelism: false,
  },
});
