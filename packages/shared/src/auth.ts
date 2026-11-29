import { z } from 'zod';
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from './constants';

// --- Esquemas (validan datos en tiempo de ejecución) ---

const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email({ message: 'Correo no válido' }));

const passwordField = z
  .string()
  .min(PASSWORD_MIN_LENGTH, { message: `Mínimo ${PASSWORD_MIN_LENGTH} caracteres` })
  .max(PASSWORD_MAX_LENGTH, { message: `Máximo ${PASSWORD_MAX_LENGTH} caracteres` });

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: 'Mínimo 2 caracteres' })
    .max(60, { message: 'Máximo 60 caracteres' }),
  email: emailField,
  password: passwordField,
});

export const loginSchema = z.object({
  email: emailField,
  // En el login no revelamos las reglas de la contraseña: solo que no esté vacía.
  password: z.string().min(1, { message: 'Ingresa tu contraseña' }).max(PASSWORD_MAX_LENGTH),
});

/** Entrada de un perfil de la familia (sin contraseña). */
export const profileLoginSchema = z.object({
  email: emailField,
  /** Código de la familia (obligatorio si la API lo tiene configurado). */
  accessCode: z.string().max(200).optional(),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(20).max(200),
});

// --- Tipos (solo existen para TypeScript, no en tiempo de ejecución) ---
// z.infer "saca" el tipo TypeScript a partir del esquema Zod,
// así no escribimos lo mismo dos veces.

/** Datos que se envían (input) para registrarse. */
export type RegisterInput = z.input<typeof registerSchema>;
export type LoginInput = z.input<typeof loginSchema>;
export type RefreshInput = z.infer<typeof refreshSchema>;
export type ProfileLoginInput = z.input<typeof profileLoginSchema>;

/** Usuario tal como lo devuelve la API: nunca incluye la contraseña ni el hash. */
export interface PublicUser {
  id: string;
  email: string;
  name: string;
  timezone: string;
  /** Color del avatar si es un perfil de la familia. */
  avatarColor: string | null;
  createdAt: string; // fecha ISO 8601
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  /** Segundos hasta que vence el access token. */
  expiresIn: number;
}

export interface AuthResponse extends AuthTokens {
  user: PublicUser;
}

/** Forma estándar de los errores de la API. */
export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}
