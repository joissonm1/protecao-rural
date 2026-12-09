import { useEffect, useState } from "react";
import { Redirect, type Href } from "expo-router";
import { getSession } from "@/api";
import { homeAfterLogin } from "@/lib/navigation";
import { loadPendingOtp } from "@/lib/pending-otp";
import { loadPrefs } from "@/lib/prefs";

/**
 * Entrada: primeira vez → Boas-vindas; sem sessão mas com um código pedido há menos de 10 min → Código
 * (o agricultor saiu da app à espera do SMS); sem sessão → Entrar; com sessão e sem lavra → Lavra; senão → Início.
 */
export default function Index() {
  const [target, setTarget] = useState<Href | null>(null);
  useEffect(() => {
    (async (): Promise<Href> => {
      const [s, prefs] = await Promise.all([getSession(), loadPrefs()]);
      if (!prefs.onboardingDone) return "/boas-vindas";
      if (s) return homeAfterLogin();
      const pending = await loadPendingOtp();
      if (pending)
        return {
          pathname: "/codigo",
          params: { phone: pending.phone, requestId: pending.requestId, resendInSec: "0", attemptsLeft: String(pending.attemptsLeft) },
        };
      return "/entrar";
    })()
      .then(setTarget)
      .catch(() => setTarget("/entrar"));
  }, []);
  return target ? <Redirect href={target} /> : null;
}
