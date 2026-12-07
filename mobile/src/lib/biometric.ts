import { Platform } from "react-native";
import * as LocalAuthentication from "expo-local-authentication";

/**
 * Face ID / impressão digital (decisão 131). Só tranca a app neste telemóvel: não substitui o código por
 * SMS nem fala com o backend (a sessão continua a ser o token guardado no SecureStore). Na web não existe.
 */

export type BiometricKind = "Face ID" | "impressão digital" | "desbloqueio do telemóvel";

/** Há sensor e a pessoa já registou o rosto ou o dedo no telemóvel. */
export async function biometricAvailable(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  try {
    return (await LocalAuthentication.hasHardwareAsync()) && (await LocalAuthentication.isEnrolledAsync());
  } catch {
    return false;
  }
}

/** Nome a mostrar ("Face ID" no iPhone e iPad com rosto; "impressão digital" no resto). */
export async function biometricKind(): Promise<BiometricKind> {
  try {
    const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
    if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) return Platform.OS === "ios" ? "Face ID" : "desbloqueio do telemóvel";
    if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) return "impressão digital";
  } catch {
    // sem informação: nome genérico
  }
  return "desbloqueio do telemóvel";
}

/** Pede o rosto ou o dedo. Devolve true só se a pessoa foi reconhecida. */
export async function authenticate(reason: string): Promise<boolean> {
  if (Platform.OS === "web") return false;
  try {
    const r = await LocalAuthentication.authenticateAsync({
      promptMessage: reason,
      cancelLabel: "Cancelar",
      fallbackLabel: "Usar o código do telemóvel",
      disableDeviceFallback: false,
    });
    return r.success;
  } catch {
    return false;
  }
}
