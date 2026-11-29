// Arranque en producción (Render).
// Si RUN_MIGRATIONS=true, aplica las migraciones pendientes antes de levantar la API.
// `prisma migrate deploy` solo aplica migraciones nuevas: nunca borra datos ni resetea la base.
import { execSync } from 'node:child_process';

if (process.env.RUN_MIGRATIONS === 'true') {
  console.log('[start] Aplicando migraciones (prisma migrate deploy)...');
  execSync('npx prisma migrate deploy', { stdio: 'inherit' });
} else {
  console.log('[start] RUN_MIGRATIONS no está en "true": no se aplican migraciones.');
}

await import('../dist/server.js');
