import type { ApiErrorBody, AuthTokens } from '@fitplan/shared';
import { API_URL } from '@/config';
import { tokenStorage } from './token-storage';

/** Error de la API con el código HTTP y el código de negocio. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

// El access token se guarda solo en memoria (dura 15 min).
let accessToken: string | null = null;
// Si hay varias peticiones con 401 a la vez, todas esperan el MISMO refresh.
let refreshInFlight: Promise<boolean> | null = null;
// Lo llama el AuthProvider para enterarse cuando la sesión ya no se puede renovar.
let sessionExpiredListener: (() => void) | null = null;

export const session = {
  setAccessToken(token: string | null) {
    accessToken = token;
  },
  async saveTokens(tokens: AuthTokens) {
    accessToken = tokens.accessToken;
    await tokenStorage.setRefreshToken(tokens.refreshToken);
  },
  async clear() {
    accessToken = null;
    await tokenStorage.clear();
  },
  onSessionExpired(listener: (() => void) | null) {
    sessionExpiredListener = listener;
  },
};

// En una "interface", el "?" marca una propiedad como opcional.
interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  /** true = envía el access token y reintenta una vez tras renovar si recibe 401. */
  auth?: boolean;
  /** Headers extra (ej. X-Family-Code). */
  headers?: Record<string, string>;
}

async function rawRequest(path: string, options: RequestOptions): Promise<Response> {
  const headers: Record<string, string> = { Accept: 'application/json', ...options.headers };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (options.auth && accessToken) headers.Authorization = `Bearer ${accessToken}`;

  try {
    return await fetch(`${API_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'NETWORK_ERROR', 'No se pudo conectar con el servidor');
  }
}

async function parseResponse<T>(response: Response): Promise<T> {
  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const body = data as ApiErrorBody | null;
    throw new ApiError(
      response.status,
      body?.error?.code ?? 'UNKNOWN_ERROR',
      body?.error?.message ?? 'Ocurrió un error inesperado',
      body?.error?.details,
    );
  }
  return data as T;
}

/** Usa el refresh token guardado para obtener tokens nuevos. Devuelve true si funcionó. */
export function refreshSession(): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      const refreshToken = await tokenStorage.getRefreshToken();
      if (!refreshToken) return false;
      const response = await rawRequest('/api/v1/auth/refresh', {
        method: 'POST',
        body: { refreshToken },
      });
      if (!response.ok) {
        if (response.status === 401) await session.clear();
        return false;
      }
      await session.saveTokens((await response.json()) as AuthTokens);
      return true;
    })().finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
}

/**
 * Petición a la API. <T> es el tipo de dato que esperamos recibir.
 * Ejemplo: apiRequest<{ user: PublicUser }>('/api/v1/auth/me', { auth: true })
 */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  let response = await rawRequest(path, options);

  if (response.status === 401 && options.auth) {
    const refreshed = await refreshSession();
    if (!refreshed) {
      sessionExpiredListener?.();
      return parseResponse<T>(response);
    }
    response = await rawRequest(path, options);
  }

  return parseResponse<T>(response);
}
