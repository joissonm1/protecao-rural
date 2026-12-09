import { useEffect, useState, type ReactNode } from "react";
import { Animated, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import NetInfo from "@react-native-community/netinfo";
import { API_MOCKING, useOfflineSavedAt } from "@/api";
import { DemoBand, OfflineBanner, OfflineState } from "@/components/ui";
import { useOnline } from "@/hooks/useOnline";
import { colors, motion, useReducedMotion } from "@/theme";
import { TopInsetContext } from "./insets";

/**
 * Moldura global: faixa SIMULADO (modo demo) e estado offline.
 * Ao perder a ligação mostra o ecrã "Está sem Internet" (C-Estados); depois de "Ver dados guardados"
 * fica só a faixa "Sem ligação" com a hora da última cópia (apólice e avisos, em AsyncStorage).
 * Os ecrãs continuam montados por baixo: quando a ligação volta, a app fica onde estava.
 * Área segura: com faixa, a faixa ocupa o topo por baixo da ilha; sem faixa, cada ecrã estende o seu
 * cabeçalho por baixo dela (`useTopInset`). Assim não fica uma tira branca por cima de ecrãs azul-claros.
 */
export function AppChrome({ children }: { children: ReactNode }) {
  const online = useOnline();
  const savedAt = useOfflineSavedAt();
  const reduced = useReducedMotion();
  const [dismissed, setDismissed] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [fade] = useState(() => new Animated.Value(0));

  // Cada nova perda de ligação volta a mostrar o ecrã (ajuste de estado no render, padrão do React).
  const [prevOnline, setPrevOnline] = useState(online);
  if (online !== prevOnline) {
    setPrevOnline(online);
    if (online !== false) setDismissed(false);
  }

  const showState = online === false && !dismissed;
  const insets = useSafeAreaInsets();
  const band = API_MOCKING || (online === false && !showState);

  useEffect(() => {
    if (!showState) return;
    fade.setValue(reduced ? 1 : 0);
    if (!reduced) Animated.timing(fade, { toValue: 1, duration: motion.base, easing: motion.easeOut, useNativeDriver: true }).start();
  }, [showState, reduced, fade]);

  async function retry() {
    setRetrying(true);
    try {
      await NetInfo.refresh();
    } finally {
      setRetrying(false);
    }
  }

  return (
    <View
      style={[
        styles.root,
        // A margem por cima da faixa leva a cor da faixa (SIMULADO às riscas laranja; sem ligação, cinzento).
        band && { paddingTop: insets.top, backgroundColor: API_MOCKING ? colors.warningBg : colors.neutralBg },
      ]}
    >
      {API_MOCKING ? <DemoBand /> : null}
      {online === false && !showState ? <OfflineBanner savedAt={savedAt} /> : null}
      <View style={styles.body}>
        <TopInsetContext.Provider value={band ? 0 : insets.top}>{children}</TopInsetContext.Provider>
        {showState ? (
          <Animated.View
            style={[StyleSheet.absoluteFill, styles.overlay, { opacity: fade, paddingTop: band ? 0 : insets.top, paddingBottom: insets.bottom }]}
            accessibilityViewIsModal
          >
            <OfflineState savedAt={savedAt} retrying={retrying} onRetry={() => void retry()} onContinue={() => setDismissed(true)} />
          </Animated.View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  body: { flex: 1, backgroundColor: colors.bg },
  overlay: { backgroundColor: colors.bg },
});
