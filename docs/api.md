# API REST (v1)

Base: `http://localhost:4000/api/v1`. JSON en request y response.

Errores, siempre con este formato:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Datos inválidos", "details": [{ "field": "email", "message": "Correo no válido" }] } }
```

| Código HTTP | `code` | Cuándo |
|---|---|---|
| 400 | `VALIDATION_ERROR` | El body no cumple el esquema Zod |
| 400 | `INVALID_JSON` | JSON mal formado |
| 401 | `UNAUTHORIZED` | Token ausente, inválido, vencido o credenciales incorrectas |
| 404 | `NOT_FOUND` | Ruta o recurso inexistente |
| 409 | `CONFLICT` | Correo ya registrado |
| 429 | `TOO_MANY_REQUESTS` | Más de 20 intentos de login/registro en 15 min |
| 500 | `INTERNAL_ERROR` | Error inesperado |

## Endpoints

### `GET /health`
`200 { "status": "ok", "db": "ok", "time": "..." }` · `503` si la base no responde.

### `POST /auth/register`
Body: `{ "name": "Ana", "email": "ana@correo.com", "password": "mínimo 8" }`
→ `201 AuthResponse`

### `POST /auth/login`
Body: `{ "email": "...", "password": "..." }` → `200 AuthResponse` · `401` si no coincide.

`AuthResponse`:
```json
{
  "user": { "id": "uuid", "email": "ana@correo.com", "name": "Ana", "timezone": "America/Lima", "createdAt": "ISO" },
  "accessToken": "jwt (15 min)",
  "refreshToken": "opaco (30 días)",
  "expiresIn": 900
}
```

### `POST /auth/refresh`
Body: `{ "refreshToken": "..." }` → `200 { accessToken, refreshToken, expiresIn }`.
El token enviado queda revocado; usa el nuevo. Reutilizar uno revocado → `401` y se cierra esa sesión.

### `POST /auth/logout`
Body: `{ "refreshToken": "..." }` → `204`. Revoca la sesión de ese dispositivo.

### `GET /auth/me`
Header: `Authorization: Bearer <accessToken>` → `200 { "user": PublicUser }`.

## Probar con curl

```bash
curl -s localhost:4000/api/v1/health
curl -s -X POST localhost:4000/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"demo@fitplan.local","password":"FitPlan123!"}'
curl -s localhost:4000/api/v1/auth/me -H "Authorization: Bearer <accessToken>"
```

## Módulos de la Fase 2

Todos exigen `Authorization: Bearer <accessToken>`. Las fechas van en la URL como `AAAA-MM-DD`
(fecha local de Lima); una fecha inválida responde `400`.

### Plan
| Método | Ruta | Qué hace |
|---|---|---|
| GET | `/plan` | Plan activo completo: mesociclos con objetivos de nutrición, split semanal, ejercicios y series × reps de cada mes. `404` si no hay plan |
| POST | `/plan` | Crea el plan de 12 semanas (plantilla en `src/modules/plan/plan-template.ts`, empieza el lunes de esta semana) y los suplementos básicos si no tienes. `201` con el plan · `409` si ya tienes uno |
| GET | `/plan/days/:date` | Lo que toca ese día: semana, mesociclo, tipo de día, bloques con las series del mes y objetivo de nutrición |

### Entrenos
| Método | Ruta | Qué hace |
|---|---|---|
| GET | `/workouts?limit=30` | Historial: fecha, título, series hechas, volumen (kg × reps) y bloques de cardio hechos |
| GET | `/workouts/:date` | Día del plan + series registradas + bloques hechos + `previous` (última vez de cada ejercicio) |
| PUT | `/workouts/:date/sets` | Body `{ exerciseId, setNumber, weightKg?, reps?, done? }`. Crea o actualiza esa serie |
| DELETE | `/workouts/:date/sets/:exerciseId/:setNumber` | Borra una serie |
| PUT | `/workouts/:date/blocks/:blockId` | Body `{ done }`. Caminata o HIIT hecho (`400` si es un bloque de pesas) |
| PUT | `/workouts/:date/complete` | Body `{ completed, notes? }`. Marca la sesión como terminada |

### Nutrición
| Método | Ruta | Qué hace |
|---|---|---|
| GET | `/nutrition/:date` | Tipo de día, objetivo, comidas, totales y suplementos activos con `taken` |
| POST | `/nutrition/:date/entries` | Body `{ name, calories, proteinG?, carbsG?, fatG? }` → `201` |
| DELETE | `/nutrition/entries/:id` | Borra una comida (`404` si no es tuya) |
| PUT | `/nutrition/:date/day-type` | Body `{ dayType: "WEIGHTS" \| "REST" \| "REFEED" \| null }`. `null` vuelve al tipo del plan |

### Suplementos
| Método | Ruta | Qué hace |
|---|---|---|
| GET | `/supplements` | Todos (activos y pausados) |
| POST | `/supplements` | Body `{ name, dose, timeOfDay: "HH:mm", notes? }` → `201` |
| PATCH | `/supplements/:id` | Cambia campos o `isActive` |
| DELETE | `/supplements/:id` | Elimina |
| PUT | `/supplements/:id/taken/:date` | Body `{ taken }` |

### Progreso
| Método | Ruta | Qué hace |
|---|---|---|
| GET | `/progress` | Medidas (de la más antigua a la más reciente) y resumen de peso inicial, actual y cambio |
| PUT | `/progress/:date` | Body con al menos una de `weightKg, waistCm, chestCm, hipCm, armCm, thighCm, bodyFatPct` (+ `notes`). Reemplaza el registro de ese día |
| DELETE | `/progress/:date` | Borra el registro de ese día |

## Fase 3: perfiles y programa

| Método | Ruta | Qué hace |
|---|---|---|
| GET | `/auth/profiles` | Público. Perfiles de la familia para "¿Quién entrena hoy?": `[{ name, email, avatarColor }]` (usuarios con `profile_order`) |
| GET | `/plan/meals` | Menú de 7 días: `[{ weekday, label, dayType, calories, proteinG, meals: [{ order, name, time, description }] }]` |
| GET | `/plan/shopping` | Lista de compras con `weeklyQty`, `monthlyQty` (4 semanas) y `perishable` |
| GET | `/plan/guide` | Guía del plan en secciones (`p`, `list`, `table`, `callout`, `checklist`, `heading`) |
| GET | `/checks?prefix=` | Marcas del usuario que empiezan con el prefijo |
| PUT | `/checks` | Body `{ key, checked }`. Claves usadas: `meal:<fecha>:<orden>`, `shop:week:<lunes>:<itemId>`, `shop:month:<AAAA-MM>:<itemId>`, `guide:<id>:<índice>` |
| DELETE | `/checks?prefix=` | Desmarca todo lo que empiece con el prefijo (reiniciar lista) |

`GET /plan/days/:date` ahora incluye `planWeek` (fase, series, RIR, qué hacer, pasos y zona 2 de esa semana)
y las series de cada ejercicio ya vienen ajustadas a la semana (`setsForWeek` en `@fitplan/shared`).
El programa de Richard está en `apps/api/src/modules/plan/rmd-program.ts` (contenido del documento "Plan de entrenamiento y nutrición – RMD").
| POST | `/auth/profile-login` | Público. Body `{ email }`. Entra sin contraseña, solo con usuarios marcados como perfil (`401` si no) |
