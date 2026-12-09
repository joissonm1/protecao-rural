import { useEffect } from "react";
import { Alert } from "react-native";
import { useSession } from "@/api";
import { authenticate, biometricAvailable, biometricKind } from "@/lib/biometric";
import { setPref, usePrefs } from "@/lib/prefs";

/**
 * Depois de entrar pela primeira vez neste telemóvel, pergunta uma vez se quer usar o Face ID
 * (ou a impressão digital) para abrir a app (decisão 131). Depois só muda no Perfil.
 */
export function BiometricOffer() {
  const session = useSession();
  const prefs = usePrefs();
  const farmerId = session?.farmer.id;

  useEffect(() => {
    if (!farmerId || prefs.biometricAsked || prefs.biometricLock) return;
    let cancelled = false;
    const t = setTimeout(async () => {
      if (cancelled || !(await biometricAvailable())) return;
      const kind = await biometricKind();
      await setPref("biometricAsked", true);
      Alert.alert(`Entrar com o ${kind}?`, `Da próxima vez, abre a app com o ${kind}, sem esperar pelo código por SMS.`, [
        { text: "Agora não", style: "cancel" },
        {
          text: `Usar o ${kind}`,
          onPress: async () => {
            if (await authenticate(`Ligar o ${kind}`)) await setPref("biometricLock", true);
          },
        },
      ]);
    }, 1500);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [farmerId, prefs.biometricAsked, prefs.biometricLock]);

  return null;
}
