# Arquitectura

```mermaid
flowchart LR
  subgraph Cliente
    M["apps/mobile<br/>Expo Router + RN Web<br/>TanStack Query, react-hook-form"]
  end
  subgraph Servidor
    A["apps/api<br/>Express 5<br/>routes → controller → service → repository"]
  end
  S["packages/shared<br/>Zod + tipos"]
  DB[("PostgreSQL 16<br/>Prisma 7")]
  M -- "HTTPS JSON<br/>Bearer JWT" --> A
  A --> DB
  S -. importado por .-> M
  S -. importado por .-> A
```

## Capas de la API

| Capa | Archivo de ejemplo | Responsabilidad |
|---|---|---|
| Rutas | `modules/auth/auth.routes.ts` | URL + middlewares (rate limit, validación Zod, auth) |
| Controlador | `auth.controller.ts` | Lee `req`, llama al servicio, escribe `res` |
| Servicio | `auth.service.ts` | Reglas de negocio (hash, rotación de tokens) |
| Repositorio | `auth.repository.ts` | Único acceso a la base (Prisma) |

Errores: los servicios lanzan `AppError(status, code, message)` y `middleware/error-handler.ts`
responde siempre con `{ "error": { "code", "message", "details?" } }`. Los errores inesperados
se registran sin el body de la petición y responden 500 genérico.

## Autenticación

- **Access token**: JWT HS256, 15 minutos, `sub` = id del usuario, `iss` = `fitplan-api`.
  En la app vive solo en memoria.
- **Refresh token**: 48 bytes aleatorios (no es JWT), 30 días. En la base se guarda solo su
  hash SHA-256. En la app se guarda en SecureStore (iOS/Android) o `localStorage` (web).
- **Rotación**: cada `/auth/refresh` revoca el token usado y entrega uno nuevo de la misma
  "familia". Si alguien reutiliza un token ya revocado, se revoca toda la familia (posible robo).
- **Contraseñas**: bcrypt con costo 12 (librería `bcryptjs`, mismo algoritmo, sin compilación nativa).
- **Login**: mismo mensaje y mismo tiempo de respuesta exista o no el correo.
- La app renueva el access token automáticamente cuando recibe un 401 (una sola renovación
  aunque haya varias peticiones a la vez) y vuelve al login si el refresh ya no es válido.

## Seguridad básica

Helmet, CORS con lista de orígenes (`CORS_ORIGINS`), límite de 100 KB en el body,
rate limit de 20 intentos / 15 min por IP en login y registro, validación Zod de todo input,
variables de entorno validadas al arrancar, consultas parametrizadas (Prisma).

## Decisiones técnicas (Fase 1)

| Decisión | Motivo |
|---|---|
| TypeScript en todo el monorepo | Pedido explícito del usuario (prevalece sobre la regla general de JS/MySQL del proyecto) |
| PostgreSQL + Prisma 7 | Pedido explícito; Prisma 7 usa `prisma.config.ts` y el adapter `@prisma/adapter-pg` |
| `typescript ~6.0.3` en todo el repo | Es la versión que fija Expo SDK 58; así API, app y shared usan la misma |
| `node-linker=hoisted` en `.npmrc` | Metro (bundler de Expo) funciona de forma más predecible con node_modules planos |
| `packages/shared` sin compilar (exporta `.ts`) | Metro, tsx y Vitest leen TS directo; para producción `tsup` lo mete en el bundle de la API |
| Refresh token opaco con hash en base | Se puede revocar y no sirve de nada si se filtra la base |
| `bcryptjs` en vez de `bcrypt` | Mismo algoritmo bcrypt, sin compilación nativa (evita fallos de instalación en Windows/Docker) |
| Web de Expo en modo `single` (SPA) | La app no necesita renderizado en servidor; se puede publicar como sitio estático |
| Tests contra Postgres real (`fitplan_test`) | Prueban SQL, restricciones y migraciones de verdad, no mocks |
| Plantilla de día por `weekday` + prescripción por mesociclo | El split se repite cada semana y solo cambian series × reps por mes |
