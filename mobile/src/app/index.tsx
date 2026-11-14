import { useEffect, useState } from "react";
import { Redirect } from "expo-router";
import { getSession } from "@/api";
import { homeAfterLogin } from "@/lib/navigation";

/** Entrada: sem sessão → Entrar; com sessão e sem lavra → Lavra; senão → Início. */
export default function Index() {
  const [target, setTarget] = useState<"/inicio" | "/entrar" | "/lavra" | null>(null);
  useEffect(() => {
    getSession()
      .then((s) => (s ? homeAfterLogin() : "/entrar"))
      .then(setTarget)
      .catch(() => setTarget("/entrar"));
  }, []);
  return target ? <Redirect href={target} /> : null;
}
