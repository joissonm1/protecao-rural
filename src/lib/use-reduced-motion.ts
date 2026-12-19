"use client";
import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

/** true quando o sistema pede menos movimento. No servidor assume que sim (sem animação até hidratar). */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(QUERY);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(QUERY).matches,
    () => true,
  );
}

/** Props dos gráficos Recharts (decisão 169): desenham-se em 0,4 s, ou aparecem logo com movimento reduzido. */
export function useChartMotion() {
  const reduced = useReducedMotion();
  return { isAnimationActive: !reduced, animationDuration: 400, animationEasing: "ease-out" as const };
}
