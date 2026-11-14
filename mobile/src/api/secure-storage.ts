import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

/**
 * Armazenamento do token: Keychain/Keystore (expo-secure-store) no telemóvel.
 * Na web (só desenvolvimento) o expo-secure-store não existe: guardamos só em memória, para nunca
 * pôr o token em localStorage. Recarregar a página termina a sessão.
 */
const memory = new Map<string, string>();
const isWeb = Platform.OS === "web";

export const secureStorage = {
  get: (k: string): Promise<string | null> => (isWeb ? Promise.resolve(memory.get(k) ?? null) : SecureStore.getItemAsync(k)),
  set: async (k: string, v: string): Promise<void> => {
    if (isWeb) memory.set(k, v);
    else await SecureStore.setItemAsync(k, v);
  },
  remove: async (k: string): Promise<void> => {
    if (isWeb) memory.delete(k);
    else await SecureStore.deleteItemAsync(k);
  },
};
