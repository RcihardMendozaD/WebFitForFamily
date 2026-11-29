# Despliegue: Neon + Render + Vercel

| Pieza | Servicio | Config en el repo |
|---|---|---|
| Base de datos PostgreSQL | Neon | — |
| API (`apps/api`) | Render, Web Service | [`render.yaml`](../render.yaml) |
| Web de la app (`apps/mobile`, export web) | Vercel | [`apps/mobile/vercel.json`](../apps/mobile/vercel.json) |

Orden recomendado: **Neon → Render → Vercel → actualizar CORS en Render**.

> Nunca subas la cadena de conexión ni secretos al repo: van solo en los paneles de Render y Vercel.

## 1. Neon (base de datos)

1. En el proyecto de Neon, copia la cadena de conexión **directa** (la que NO tiene `-pooler` en el host).
   Debe terminar en `?sslmode=require`.
   Se usa la directa porque `prisma migrate deploy` no funciona bien a través del pooler.
2. Guárdala: la pegarás en Render como `DATABASE_URL`.

## 2. Render (API)

**Opción A, Blueprint (recomendada):** New → Blueprint → elige este repo. Render lee `render.yaml` y crea
el servicio `fitplan-api`. Te pedirá los valores marcados como secretos.

**Opción B, Web Service manual:** New → Web Service → este repo, con:

| Campo | Valor |
|---|---|
| Root Directory | *(vacío, raíz del repo)* |
| Runtime | Node |
| Build Command | `corepack enable && pnpm install --frozen-lockfile --prod=false && pnpm --filter @fitplan/api build && pnpm --filter @fitplan/api db:deploy` |
| Start Command | `pnpm --filter @fitplan/api start` |
| Health Check Path | `/api/v1/health` |

Variables de entorno en Render:

| Variable | Valor |
|---|---|
| `NODE_VERSION` | `22` |
| `NODE_ENV` | `production` |
| `DATABASE_URL` | cadena directa de Neon |
| `JWT_ACCESS_SECRET` | aleatoria de 32+ caracteres (el Blueprint la genera sola). Para crearla tú: `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"` |
| `CORS_ORIGINS` | URL de la web en Vercel, p. ej. `https://fitplan.vercel.app` (varias separadas por coma) |

`PORT` no hace falta: Render la define y la API la lee.

Notas:
- Las migraciones (`prisma migrate deploy`) se aplican en cada build. Solo aplican migraciones nuevas y nunca borran datos.
  En un plan pago puedes moverlas a *Pre-Deploy Command*.
- El seed (`db:seed`) **no** corre en producción. Crea tu cuenta desde la pantalla de registro.
- En el plan gratuito, el servicio se duerme tras unos minutos sin uso; la primera petición tarda ~1 minuto.
- Verificación: abre `https://<tu-servicio>.onrender.com/api/v1/health` y debe responder `{"status":"ok","db":"ok",...}`.

## 3. Vercel (web de la app)

El proyecto actual de Vercel apunta a `apps/api` y por eso falla: la API va en Render.
En **Settings → Build and Deployment** cambia (o crea un proyecto nuevo) con:

| Campo | Valor |
|---|---|
| Root Directory | `apps/mobile` |
| Framework Preset | Other |
| "Include files outside the root directory" | Activado (necesario para `packages/shared`) |
| Install / Build / Output | los toma de `apps/mobile/vercel.json`, no hace falta escribirlos: `pnpm install --frozen-lockfile`, `pnpm exec expo export --platform web`, `dist` |
| Node.js Version | 22.x |

Variable de entorno en Vercel (Production y Preview):

| Variable | Valor |
|---|---|
| `EXPO_PUBLIC_API_URL` | URL de Render, p. ej. `https://fitplan-api.onrender.com` (sin `/` al final) |

Es una variable **pública** (queda dentro del JavaScript). Nunca pongas secretos con prefijo `EXPO_PUBLIC_`.
Si la cambias, haz *Redeploy*: se lee al compilar.

`vercel.json` incluye una regla que manda cualquier ruta a `index.html`, así `/login` o `/register` funcionan al recargar.

## 4. Cerrar el círculo

1. Copia la URL final de Vercel y ponla en `CORS_ORIGINS` en Render (Render redespliega solo).
2. Abre la web, crea tu cuenta e inicia sesión.
3. Si ves "No se pudo conectar con el servidor": revisa `EXPO_PUBLIC_API_URL` en Vercel y `CORS_ORIGINS` en Render,
   y espera a que el servicio gratuito de Render despierte.

## Dominio propio (más adelante)

- Web: Vercel → Settings → Domains → `app.tudominio.com`.
- API: Render → Settings → Custom Domains → `api.tudominio.com`.
- Luego actualiza `EXPO_PUBLIC_API_URL` en Vercel (y redeploy) y `CORS_ORIGINS` en Render. Ambos servicios ponen HTTPS automáticamente.

## Cómo se verificó esta configuración

Simulación local, sin tocar servicios reales:
- Build de Render con `NODE_ENV=production`: instalación, `build`, `db:deploy` contra un Postgres vacío y `start`.
  `/api/v1/health` respondió ok y el registro creó un usuario.
- Build de Vercel desde `apps/mobile` con `EXPO_PUBLIC_API_URL`: el export generó `dist/` con la URL incluida.
