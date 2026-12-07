import { useEffect, type ReactNode } from "react";
import { AppState, View } from "react-native";
import { router, useSegments } from "expo-router";
import { getSession, onSessionChange, touch } from "@/api";

/**
 * Protege os separadores: sem sessão (saiu, 401 ou 30 min sem actividade) volta a "Entrar".
 * Cada toque conta como actividade; ao voltar à app verifica o limite de inactividade.
 */
export function SessionGate({ children }: { children: ReactNode }) {
  const segments = useSegments();
  const inTabs = segments[0] === "(tabs)";

  useEffect(
    () =>
      onSessionChange((s) => {
        if (!s && inTabs) router.replace({ pathname: "/entrar", params: { fim: "1" } });
      }),
    [inTabs],
  );

  useEffect(() => {
    const sub = AppState.addEventListener("change", (st) => {
      if (st === "active") void getSession();
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!inTabs) return;
    void getSession().then((s) => {
      if (!s) router.replace({ pathname: "/entrar", params: { fim: "1" } });
    });
  }, [inTabs]);

  return (
    <View style={{ flex: 1 }} onTouchStart={() => void touch()}>
      {children}
    </View>
  );
}
