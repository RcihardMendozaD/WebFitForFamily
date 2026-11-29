import { z } from 'zod';

// Validamos las variables de entorno al arrancar: si falta algo, la API
// no arranca y muestra un error claro (mejor que fallar a mitad de una petición).
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(0).max(65535).default(4000),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL es obligatoria'),
  JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET debe tener al menos 32 caracteres'),
  CORS_ORIGINS: z
    .string()
    .default('http://localhost:8081')
    .transform((value) =>
      value
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean),
    ),
  /**
   * Código de acceso de la familia. Si está definido, ver los perfiles y entrar a uno
   * exige este código (en producción, siempre definirlo). Sin definir = sin código (desarrollo).
   */
  FAMILY_ACCESS_CODE: z
    .string()
    .min(8, 'FAMILY_ACCESS_CODE debe tener al menos 8 caracteres')
    .optional()
    .or(z.literal('').transform(() => undefined)),
  /** "false" cierra el registro público. Por defecto: abierto fuera de producción, cerrado en producción. */
  ALLOW_REGISTRATION: z.enum(['true', 'false']).optional(),
});

// "export type Env" crea un tipo TypeScript a partir del esquema.
export type Env = z.infer<typeof envSchema>;

function loadEnv(): Env {
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    const problems = result.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`);
    throw new Error(`Variables de entorno inválidas:\n${problems.join('\n')}`);
  }
  return result.data;
}

export const env = loadEnv();
