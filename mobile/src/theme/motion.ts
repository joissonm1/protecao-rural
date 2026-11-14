import { useEffect, useState } from "react";
import { AccessibilityInfo, Easing } from "react-native";

/**
 * Movimento da app: curto e funcional (mostrar de onde vem um ecrã, confirmar um toque, chamar a atenção
 * para um erro). Nada em loop nem decorativo. Tudo com o driver nativo.
 * Com "Reduzir movimento" ligado no telemóvel, os componentes saltam directamente para o estado final.
 */
export const motion = {
  /** Toque num botão ou separador. */
  fast: 140,
  /** Entrada de conteúdo, mudança de separador. */
  base: 220,
  /** Ecrã de sucesso ou estado. */
  slow: 320,
  /** Atraso entre elementos que entram em sequência. */
  stagger: 70,
  easeOut: Easing.out(Easing.cubic),
  /** Escala do botão premido. */
  pressScale: 0.97,
} as const;

/**
 * Opções comuns das pilhas (Stack): o ecrã seguinte entra pela direita, como no resto do telemóvel,
 * e no iOS pode voltar-se a deslizar da borda. Com "Reduzir movimento" o próprio sistema troca por fade.
 */
export const stackMotion = {
  headerShown: false,
  animation: "slide_from_right",
  animationDuration: motion.slow,
  gestureEnabled: true,
} as const;

let reducedCache = false;
void AccessibilityInfo.isReduceMotionEnabled()
  .then((v) => {
    reducedCache = v;
  })
  .catch(() => undefined);

/** true quando o utilizador pediu "Reduzir movimento" (iOS) ou "Remover animações" (Android). */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(reducedCache);
  useEffect(() => {
    let alive = true;
    void AccessibilityInfo.isReduceMotionEnabled()
      .then((v) => {
        reducedCache = v;
        if (alive) setReduced(v);
      })
      .catch(() => undefined);
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", (v) => {
      reducedCache = v;
      setReduced(v);
    });
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);
  return reduced;
}
