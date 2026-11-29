// Configuración de Prisma 7 (reemplaza la "url" que antes iba en schema.prisma).
import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    // Usamos process.env (y no env()) para que "prisma generate" funcione
    // aunque todavía no exista el archivo .env (por ejemplo, en el install).
    url: process.env.DATABASE_URL ?? '',
  },
});
