# Despliegue en producción (direcciones gratuitas)

> **Producción actual:** web https://webfitforfamily-mobile.vercel.app · API https://fitplan-api-2dt4.onrender.com.
> `myfitfamily.com` pertenece a otra persona (reventa en GoDaddy), así que no se usa. Si compras un dominio
> libre, sigue las secciones de dominio y DNS de abajo con tu nombre y actualiza `CORS_ORIGINS` y `EXPO_PUBLIC_API_URL`.

| Pieza | Servicio | Dirección | Config en el repo |
|---|---|---|---|
| Base de datos PostgreSQL | Neon (gratis) | — | — |
| API (`apps/api`) | Render, Web Service (gratis) | https://api.myfitfamily.com | [`render.yaml`](../render.yaml) |
| Web (`apps/mobile`, export web de Expo) | Vercel (Hobby, gratis) | https://myfitfamily.com y https://www.myfitfamily.com | [`apps/mobile/vercel.json`](../apps/mobile/vercel.json), [`apps/mobile/.env.production`](../apps/mobile/.env.production) |

Orden: **Neon → Render → Vercel → DNS en el registrador → migrar → seed → pruebas**.

> Nunca subas la cadena de conexión ni el secreto JWT al repo: van solo en los paneles de Render (y,
> si quieres que se corran migraciones desde tu PC, en `apps/api/.env.production.local`, que git ignora).

## Variables de entorno

### Render (`fitplan-api`)

| Variable | Valor | ¿Secreta? |
|---|---|---|
| `NODE_VERSION` | `22` | no (ya en `render.yaml`) |
| `NODE_ENV` | `production` | no (ya en `render.yaml`) |
| `CORS_ORIGINS` | `https://myfitfamily.com,https://www.myfitfamily.com` | no (ya en `render.yaml`) |
| `RUN_MIGRATIONS` | `false` hasta aprobar la migración; después `true` | no |
| `DATABASE_URL` | cadena **directa** de Neon (host sin `-pooler`), termina en `?sslmode=require` | **sí** |
| `JWT_ACCESS_SECRET` | valor de `apps/api/.env.production.local` (64 caracteres aleatorios) | **sí** |
| `FAMILY_ACCESS_CODE` | valor de `apps/api/.env.production.local`. Cada dispositivo lo escribe una vez en "¿Quién entrena hoy?" | **sí** |
| `ALLOW_REGISTRATION` | `false` (registro público cerrado; ya en `render.yaml`) | no |

`PORT` no hace falta: Render la define y la API la lee.

### Vercel (proyecto de la web)

| Variable | Valor | ¿Secreta? |
|---|---|---|
| `EXPO_PUBLIC_API_URL` | `https://api.myfitfamily.com` | no (es pública: va dentro del JavaScript). Ya está en `apps/mobile/.env.production`; ponerla también en Vercel no hace daño |

### Neon

Nada que configurar aparte de crear el proyecto (región recomendada: **AWS us-east-1** o la más cercana a la región de Render).

## 1. Neon

1. Crea un proyecto (plan Free) y una base `fitplan` (o usa `neondb`).
2. **Connect** → desactiva "Connection pooling" → copia la cadena. Debe verse así (sin `-pooler`):
   `postgresql://USUARIO:CLAVE@ep-xxxx.REGION.aws.neon.tech/fitplan?sslmode=require`
3. Guárdala para el paso 2. No la pegues en chats ni en el repo.

## 2. Render (API)

1. Sube el código a la rama `main` de GitHub.
2. Render → **New → Blueprint** → elige el repo `WebFitForFamily`. Lee `render.yaml` y crea `fitplan-api` (plan Free).
3. Te pedirá los valores secretos: `DATABASE_URL` (Neon), y `JWT_ACCESS_SECRET` y `FAMILY_ACCESS_CODE`
   (ambos de `apps/api/.env.production.local`).
4. Espera el primer deploy. Con `RUN_MIGRATIONS=false` la API arranca pero la base está vacía:
   `https://fitplan-api.onrender.com/api/v1/health` debe responder `{"status":"ok","db":"ok"}`
   (el health solo prueba la conexión).
5. **Settings → Custom Domains**: `api.myfitfamily.com` ya viene del Blueprint. Render muestra el CNAME a crear
   (paso 4) y emite el certificado HTTPS solo cuando el DNS apunta bien.

Plan Free: el servicio se duerme tras ~15 min sin uso; la primera petición tarda ~1 minuto.

## 3. Vercel (web)

1. **Add New → Project** → importa `WebFitForFamily` (rama `main`).
2. **Root Directory**: `apps/mobile`. Framework Preset: **Other**.
3. Activa **"Include files outside the root directory in the Build Step"** (necesario para `packages/shared`).
4. Install / Build / Output se leen de `apps/mobile/vercel.json`. Node.js 22.x.
5. (Opcional) Environment Variables → `EXPO_PUBLIC_API_URL=https://api.myfitfamily.com` en Production.
6. Deploy. Luego **Settings → Domains** → agrega `myfitfamily.com` y `www.myfitfamily.com`
   (deja `www` redirigiendo a `myfitfamily.com`, o al revés).

## 4. DNS en el registrador de myfitfamily.com

En el panel DNS de tu registrador (borra antes cualquier registro `A`/`CNAME` "parking" que tenga `@`, `www` o `api`):

| Tipo | Nombre / Host | Valor | Para qué |
|---|---|---|---|
| `A` | `@` | `76.76.21.21` | myfitfamily.com → Vercel |
| `CNAME` | `www` | `cname.vercel-dns.com` | www → Vercel |
| `CNAME` | `api` | `fitplan-api.onrender.com` | API → Render |

- Si Vercel o Render te muestran **otro valor** en su pantalla de dominios, usa el que ellos muestran (a veces Vercel
  da un CNAME propio del proyecto, tipo `xxxx.vercel-dns-0xx.com`).
- Si el nombre de tu servicio en Render no es `fitplan-api`, el CNAME de `api` cambia (`<servicio>.onrender.com`).
- TTL: el mínimo que permita (300 s o "automático"). La propagación suele tardar de minutos a 1 h.
- Si tu dominio usa Cloudflare como DNS: pon los registros en **DNS only** (nube gris), no "proxied".
- No hay que tocar MX/TXT de correo.

HTTPS: Vercel y Render emiten los certificados solos cuando el DNS ya apunta a ellos.

## 5. Migraciones y datos iniciales (con aprobación)

- Migrar: en Render pon `RUN_MIGRATIONS=true` → **Manual Deploy**. Al arrancar corre `prisma migrate deploy`
  (solo aplica migraciones nuevas; nunca borra datos). Puedes dejarlo en `true`: en cada deploy aplica solo lo pendiente.
- Seed (perfiles Willy, Betty, Richard, Pierina + programa de Richard): desde una PC con la `DATABASE_URL` de Neon:
  ```bash
  cd apps/api
  NODE_ENV=production SEED_ALLOW_PRODUCTION=true DATABASE_URL="<cadena de Neon>" pnpm exec prisma db seed
  ```
  En producción el seed **no** crea el usuario demo, **no** borra nada y asigna contraseñas aleatorias a los perfiles
  (se entra tocando el perfil).

## 6. Pruebas rápidas

```bash
curl -s https://api.myfitfamily.com/api/v1/health
curl -s https://api.myfitfamily.com/api/v1/auth/profiles
curl -sI https://myfitfamily.com | head -1
```
