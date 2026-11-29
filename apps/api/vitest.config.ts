import { readFileSync } from 'node:fs';
import { parse } from 'dotenv';
import { defineConfig } from 'vitest/config';

// Cargamos las variables de .env.test para que los tests usen la base "fitplan_test".
const testEnv = parse(readFileSync(new URL('./.env.test', import.meta.url)));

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
