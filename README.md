# FitPlan

App personal de entrenamiento y nutrición: plan de 12 semanas en 3 mesociclos
(Arranque, Quema, Definición), split semanal, bloques de caminata, pesas y HIIT,
objetivos de nutrición por mes y tipo de día, y suplementos.

Zona horaria `America/Lima`; unidades kg, cm y kcal; interfaz en español.

> Estado: **Fase 3**. Selector de perfiles estilo Netflix (Willy, Betty, Richard, Pierina) y el
> programa completo de Richard (documento RMD): rutina con progresión semanal, menú de 7 días,
> compras de la semana y del mes, suplementos y guía. Pestañas: **Hoy · Entreno · Comidas · Compras · Más**
> (Progreso, Guía, Suplementos). En computadora el menú va a la izquierda y el contenido en 2 columnas.

| Login | Validación | Inicio |
|---|---|---|
| ![Login](docs/screenshots/login.png) | ![Validación](docs/screenshots/login-validation.png) | ![Inicio](docs/screenshots/home.png) |

## Estructura

```
.
├── apps/
│   ├── api/        API REST: Node.js + Express 5 + TypeScript + Prisma 7 (PostgreSQL)
│   └── mobile/     App: Expo SDK 58 + Expo Router + TypeScript (iOS, Android y web)
├── packages/
│   └── shared/     Esquemas Zod y tipos compartidos entre la API y la app
├── docker/         Script de inicio de Postgres (crea la base de tests)
├── docs/           Arquitectura, diagrama ER, API y guía rápida de TypeScript
└── docker-compose.yml
```

## Requisitos

- Node.js 22 LTS o superior
- pnpm 10 (`corepack enable` lo activa con la versión de `packageManager`)
- Docker Desktop (para PostgreSQL)
- Para el teléfono: la app **Expo Go** o un emulador Android/iOS

## Puesta en marcha (local)

```bash
# 1. Dependencias (también genera el cliente de Prisma)
pnpm install

# 2. Variables de entorno
cp .env.example .env                       # Postgres de docker-compose
cp apps/api/.env.example apps/api/.env     # API (cambia JWT_ACCESS_SECRET)
cp apps/mobile/.env.example apps/mobile/.env

# 3. Base de datos
pnpm db:up          # levanta Postgres 16 en Docker (bases fitplan y fitplan_test)
pnpm db:migrate     # aplica las migraciones de Prisma
pnpm db:seed        # crea el usuario demo y el plan de 12 semanas

# 4. API (http://localhost:4000)
pnpm dev:api

# 5. App (en otra terminal)
pnpm dev:web        # navegador en http://localhost:8081
pnpm dev:mobile     # QR para Expo Go / emuladores
```

Perfiles del seed: Willy, Betty, Richard y Pierina (`<nombre>@fitplan.family`). En "¿Quién entrena hoy?" se entra tocando el perfil, sin contraseña (`POST /auth/profile-login`, solo para usuarios marcados como perfil). Solo Richard tiene su programa cargado; el seed no borra datos de los perfiles si lo vuelves a correr. Usuario demo: `demo@fitplan.local` / `FitPlan123!`.

**Teléfono físico o emulador Android:** `localhost` no apunta a tu PC. Pon en
`apps/mobile/.env` la IP de tu PC (`EXPO_PUBLIC_API_URL=http://192.168.x.x:4000`)
o `http://10.0.2.2:4000` en el emulador Android, y agrega ese origen a `CORS_ORIGINS` si usas web.

## Scripts útiles

| Comando | Qué hace |
|---|---|
| `pnpm test` | Tests de la API (Vitest + Supertest) contra la base `fitplan_test` |
| `pnpm typecheck` | Revisa tipos en todos los paquetes |
| `pnpm build:api` | Compila la API a `apps/api/dist` (`pnpm --filter @fitplan/api start` la ejecuta) |
| `pnpm db:reset` | Borra y recrea la base local de desarrollo + seed (**borra los datos locales**) |
| `pnpm --filter @fitplan/api db:studio` | Abre Prisma Studio para ver las tablas |
| `pnpm --filter @fitplan/mobile export:web` | Build web estático de la app |

## Documentación

- [Arquitectura y decisiones técnicas](docs/architecture.md)
- [Diagrama entidad-relación](docs/database.md)
- [API REST](docs/api.md)
- [TypeScript en este proyecto (guía rápida)](docs/typescript-basics.md)
- [Despliegue: Neon + Render (API) + Vercel (web)](docs/deploy.md)
