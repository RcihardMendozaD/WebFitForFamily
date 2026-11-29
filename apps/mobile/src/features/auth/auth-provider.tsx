import { useQueryClient } from '@tanstack/react-query';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { AuthResponse, LoginInput, PublicUser, RegisterInput } from '@fitplan/shared';
import { refreshSession, session } from '@/lib/api-client';
import { tokenStorage } from '@/lib/token-storage';
import { authApi } from './auth-api';

/** 'loading' mientras revisamos si hay una sesión guardada al abrir la app. */
type AuthStatus = 'loading' | 'signedIn' | 'signedOut';

interface AuthContextValue {
  status: AuthStatus;
  user: PublicUser | null;
  login: (input: LoginInput) => Promise<void>;
  /** Entra con un perfil de la familia (sin contraseña). */
  loginProfile: (email: string) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
}

// "| null" = el contexto puede no existir si se usa fuera del Provider.
const AuthContext = createContext<AuthContextValue | null>(null);

export const ME_QUERY_KEY = ['auth', 'me'] as const;

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [user, setUser] = useState<PublicUser | null>(null);

  const signOutLocally = useCallback(async () => {
    await session.clear();
    queryClient.clear();
    setUser(null);
    setStatus('signedOut');
  }, [queryClient]);

  // Al abrir la app: si hay refresh token guardado, intentamos renovar la sesión.
  useEffect(() => {
    session.onSessionExpired(() => void signOutLocally());
    (async () => {
      try {
        const ok = await refreshSession();
        if (!ok) {
          setStatus('signedOut');
          return;
        }
        const me = await authApi.me();
        queryClient.setQueryData(ME_QUERY_KEY, me);
        setUser(me);
        setStatus('signedIn');
      } catch {
        // Sin conexión u otro error: mostramos el login.
        setStatus('signedOut');
      }
    })();
    return () => session.onSessionExpired(null);
  }, [queryClient, signOutLocally]);

  const handleAuthResponse = useCallback(
    async (response: AuthResponse) => {
      await session.saveTokens(response);
      queryClient.setQueryData(ME_QUERY_KEY, response.user);
      setUser(response.user);
      setStatus('signedIn');
    },
    [queryClient],
  );

  const login = useCallback(
    async (input: LoginInput) => handleAuthResponse(await authApi.login(input)),
    [handleAuthResponse],
  );

  const loginProfile = useCallback(
    async (email: string) => handleAuthResponse(await authApi.profileLogin(email)),
    [handleAuthResponse],
  );

  const register = useCallback(
    async (input: RegisterInput) => handleAuthResponse(await authApi.register(input)),
    [handleAuthResponse],
  );

  const logout = useCallback(async () => {
    const refreshToken = await tokenStorage.getRefreshToken();
    if (refreshToken) {
      // Si falla (sin internet), igual cerramos la sesión en el dispositivo.
      await authApi.logout(refreshToken).catch(() => undefined);
    }
    await signOutLocally();
  }, [signOutLocally]);

  const value = useMemo(
    () => ({ status, user, login, loginProfile, register, logout }),
    [status, user, login, loginProfile, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  }
  return context;
}
