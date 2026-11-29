import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';
import { env } from '../config/env';

// Prisma 7 se conecta a PostgreSQL mediante un "driver adapter" (node-postgres).
const adapter = new PrismaPg({ connectionString: env.DATABASE_URL });

// Una sola instancia para toda la API (reutiliza el pool de conexiones).
export const prisma = new PrismaClient({ adapter });
