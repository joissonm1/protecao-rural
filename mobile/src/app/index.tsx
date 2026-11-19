import { useEffect, useState } from "react";
import { Redirect } from "expo-router";
import { getSession } from "@/api";
import { homeAfterLogin } from "@/lib/navigation";
import { loadPrefs } from "@/lib/prefs";

/** Entrada: primeira vez → Boas-vindas; sem sessão → Entrar; com sessão e sem lavra → Lavra; senão → Início. */
export default function Index() {
  const [target, setTarget] = useState<"/inicio" | "/entrar" | "/lavra" | "/boas-vindas" | null>(null);
  useEffect(() => {
    Promise.all([getSession(), loadPrefs()])
      .then(([s, prefs]) => (!prefs.onboardingDone ? "/boas-vindas" : s ? homeAfterLogin() : "/entrar"))
      .then(setTarget)
      .catch(() => setTarget("/entrar"));
  }, []);
  return target ? <Redirect href={target} /> : null;
}
