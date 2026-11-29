import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// Guardamos SOLO el refresh token de forma persistente.
// - iOS/Android: SecureStore (Keychain / Keystore cifrados).
// - Web: localStorage (SecureStore no existe en navegador).
// El access token vive solo en memoria (ver api-client.ts).
const REFRESH_TOKEN_KEY = 'fitplan.refreshToken';

const isWeb = Platform.OS === 'web';

export const tokenStorage = {
  async getRefreshToken(): Promise<string | null> {
    if (isWeb) {
      return globalThis.localStorage?.getItem(REFRESH_TOKEN_KEY) ?? null;
    }
    return SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
  },

  async setRefreshToken(token: string): Promise<void> {
    if (isWeb) {
      globalThis.localStorage?.setItem(REFRESH_TOKEN_KEY, token);
      return;
    }
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token);
  },

  async clear(): Promise<void> {
    if (isWeb) {
      globalThis.localStorage?.removeItem(REFRESH_TOKEN_KEY);
      return;
    }
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
  },
};
