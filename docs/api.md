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
