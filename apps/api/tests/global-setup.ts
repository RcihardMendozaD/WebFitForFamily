import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { parse } from 'dotenv';

// Antes de todos los tests: aplicamos las migraciones a la base de tests.
export default function setup() {
  const testEnv = parse(readFileSync(new URL('../.env.test', import.meta.url)));
  if (process.env.TEST_DATABASE_URL) testEnv.DATABASE_URL = process.env.TEST_DATABASE_URL;
  execSync('npx prisma migrate deploy', {
    cwd: new URL('..', import.meta.url),
    env: { ...process.env, ...testEnv },
    stdio: 'inherit',
  });
}
