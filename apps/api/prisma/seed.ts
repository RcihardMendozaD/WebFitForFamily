// Datos iniciales (seed) para desarrollo: un usuario demo con el plan de 12 semanas.
// Ejecutar con:  pnpm db:seed
// Es idempotente: si lo corres de nuevo, rehace el plan y suplementos SOLO del usuario demo.
import 'dotenv/config';
import { randomBytes } from 'node:crypto';
import { PrismaPg } from '@prisma/adapter-pg';
import { hash } from 'bcryptjs';
import { PrismaClient } from '../src/generated/prisma/client';
import { createDefaultPlan } from '../src/modules/plan/plan-template';
import { createRmdProgram } from '../src/modules/plan/rmd-program';

if (process.env.NODE_ENV === 'production' && process.env.SEED_ALLOW_PRODUCTION !== 'true') {
  console.error('El seed no se ejecuta en producción (usa SEED_ALLOW_PRODUCTION=true si es a propósito).');
  process.exit(1);
}

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error('Falta DATABASE_URL (copia apps/api/.env.example a apps/api/.env).');
  process.exit(1);
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: databaseUrl }) });

const SEED_EMAIL = (process.env.SEED_USER_EMAIL ?? 'demo@fitplan.local').toLowerCase();
const SEED_PASSWORD = process.env.SEED_USER_PASSWORD ?? 'FitPlan123!';
const SEED_NAME = process.env.SEED_USER_NAME ?? 'Demo';

async function main() {
  // En producción solo se crean los perfiles de la familia (no destructivo):
  // nada de usuario demo con contraseña conocida.
  if (process.env.NODE_ENV !== 'production') await seedDemoUser();
  await seedFamilyProfiles();
}

async function seedDemoUser() {
  const passwordHash = await hash(SEED_PASSWORD, 12);
  const user = await prisma.user.upsert({
    where: { email: SEED_EMAIL },
    update: { name: SEED_NAME, passwordHash },
    create: { email: SEED_EMAIL, name: SEED_NAME, passwordHash },
  });

  // Rehacemos el plan y los suplementos del usuario demo (solo de este usuario).
  await prisma.plan.deleteMany({ where: { userId: user.id } });
  await prisma.supplement.deleteMany({ where: { userId: user.id } });

  // Los datos del plan viven en src/modules/plan/plan-template.ts (los usa también la API).
  const plan = await createDefaultPlan(prisma, user.id);

  const counts = {
    mesocycles: await prisma.mesocycle.count({ where: { planId: plan.id } }),
    workoutDays: await prisma.workoutDay.count({ where: { planId: plan.id } }),
    exercises: await prisma.exercise.count({ where: { block: { workoutDay: { planId: plan.id } } } }),
    nutritionTargets: await prisma.nutritionTarget.count({ where: { mesocycle: { planId: plan.id } } }),
    supplements: await prisma.supplement.count({ where: { userId: user.id } }),
  };
  console.log(`Seed listo para ${SEED_EMAIL}:`, counts);
}

// ---------- Perfiles de la familia ----------
// Se crean si no existen. NO se borra nada: volver a correr el seed no pierde registros.
// En producción, si no se define, cada perfil recibe una contraseña aleatoria que nadie conoce
// (se entra tocando el perfil; así el login por correo no queda abierto con una clave conocida).
const PROFILE_PASSWORD =
  process.env.SEED_PROFILE_PASSWORD ??
  (process.env.NODE_ENV === 'production' ? randomBytes(32).toString('base64url') : 'FitPlan123!');
const FAMILY = [
  { name: 'Willy', email: 'willy@fitplan.family', avatarColor: '#E50914' },
  { name: 'Betty', email: 'betty@fitplan.family', avatarColor: '#F5A623' },
  { name: 'Richard', email: 'richard@fitplan.family', avatarColor: '#3DDC84', program: 'rmd' as const },
  { name: 'Pierina', email: 'pierina@fitplan.family', avatarColor: '#8B5CF6' },
];

async function seedFamilyProfiles() {
  const passwordHash = await hash(PROFILE_PASSWORD, 12);
  for (const [index, member] of FAMILY.entries()) {
    const user = await prisma.user.upsert({
      where: { email: member.email },
      update: { name: member.name, avatarColor: member.avatarColor, profileOrder: index + 1 },
      create: {
        email: member.email,
        name: member.name,
        passwordHash,
        avatarColor: member.avatarColor,
        profileOrder: index + 1,
      },
    });

    let status = 'sin plan (se cargará después)';
    if (member.program === 'rmd') {
      const hasPlan = await prisma.plan.count({ where: { userId: user.id, isActive: true } });
      if (hasPlan) {
        status = 'ya tenía plan (no se toca)';
      } else {
        await createRmdProgram(prisma, user.id);
        status = 'plan RMD creado';
      }
    }
    console.log(`Perfil ${member.name} (${member.email}): ${status}`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
