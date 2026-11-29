# TypeScript en FitPlan (guía rápida)

TypeScript es JavaScript con **tipos**: le dices al editor qué forma tienen tus datos y te avisa
de errores antes de ejecutar. Al final todo se convierte en JavaScript normal.
Estos son los conceptos que aparecen en la Fase 1, con el archivo donde verlos.

## 1. Anotar tipos con `:`

```ts
function signAccessToken(userId: string): string { ... }
//                          ^ parámetro     ^ lo que devuelve
```
Si llamas `signAccessToken(123)`, el editor lo marca en rojo. → `apps/api/src/modules/auth/token.service.ts`

## 2. `interface` y `type`: describir objetos

```ts
interface PublicUser {
  id: string;
  email: string;
  createdAt: string;
}
type Props = { label: string; loading?: boolean }; // "?" = opcional
```
Son equivalentes para objetos; usamos `interface` para datos y `type` para props de componentes.
→ `packages/shared/src/auth.ts`, `apps/mobile/src/components/ui/big-button.tsx`

## 3. Uniones `|`: "uno de estos valores"

```ts
type AuthStatus = 'loading' | 'signedIn' | 'signedOut';
let user: PublicUser | null = null; // un usuario o nada
```
→ `apps/mobile/src/features/auth/auth-provider.tsx`

## 4. Inferir tipos desde Zod (`z.infer`)

El esquema Zod valida en ejecución; `z.infer` genera el tipo para el editor. Así no escribes lo mismo dos veces.
```ts
export const loginSchema = z.object({ email: ..., password: ... });
export type LoginInput = z.input<typeof loginSchema>; // { email: string; password: string }
```
→ `packages/shared/src/auth.ts` (lo usan la API y la app)

## 5. Genéricos `<T>`: funciones que sirven para cualquier tipo

```ts
apiRequest<{ user: PublicUser }>('/api/v1/auth/me', { auth: true });
//         ^ "esta petición devuelve un objeto con user"
useRef<TextInputInstance>(null);  // la referencia apunta a un TextInput
```
→ `apps/mobile/src/lib/api-client.ts`, `apps/api/src/middleware/validate.ts`

## 6. `import type`

```ts
import type { Request, Response } from 'express';
```
Importa solo tipos (desaparecen al compilar). → `apps/api/src/modules/auth/auth.controller.ts`

## 7. `as const` y tipos derivados

```ts
export const DAY_TYPES = ['WEIGHTS', 'REST', 'REFEED'] as const;
export type DayType = (typeof DAY_TYPES)[number]; // 'WEIGHTS' | 'REST' | 'REFEED'
```
→ `packages/shared/src/plan.ts`

## 8. Clases con `readonly`

```ts
class AppError extends Error {
  readonly status: number; // no se puede modificar después de crearse
}
```
→ `apps/api/src/lib/errors.ts`

## Cómo revisar tipos

```bash
pnpm typecheck   # revisa api, mobile y shared
```
Si algo sale en rojo y no sabes por qué, pégame el error y lo vemos juntos.
