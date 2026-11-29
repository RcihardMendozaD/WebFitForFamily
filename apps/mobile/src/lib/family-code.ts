import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// Código de la familia: se escribe una vez por dispositivo y se recuerda
// (también después de "Cambiar de perfil"). Web: localStorage; celular: SecureStore.
const KEY = 'fitplan.familyCode';
const isWeb = Platform.OS === 'web';

export const familyCodeStorage = {
  async get(): Promise<string | null> {
    if (isWeb) return globalThis.localStorage?.getItem(KEY) ?? null;
    return SecureStore.getItemAsync(KEY);
  },
  async set(code: string): Promise<void> {
    if (isWeb) {
      globalThis.localStorage?.setItem(KEY, code);
      return;
    }
    await SecureStore.setItemAsync(KEY, code);
  },
  async clear(): Promise<void> {
    if (isWeb) {
      globalThis.localStorage?.removeItem(KEY);
      return;
    }
    await SecureStore.deleteItemAsync(KEY);
  },
};
