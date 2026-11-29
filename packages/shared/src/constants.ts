// Constantes de dominio compartidas.

export const APP_TIMEZONE = 'America/Lima';

/** Duración del access token (JWT). */
export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;

/** Duración del refresh token. */
export const REFRESH_TOKEN_TTL_DAYS = 30;

/** Reglas de contraseña (las mismas en la app y en la API). */
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 72; // límite real de bcrypt (72 bytes)
