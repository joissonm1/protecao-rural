import { useEffect, useState, type ReactNode } from "react";
import { Animated, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import NetInfo from "@react-native-community/netinfo";
import { API_MOCKING, useOfflineSavedAt } from "@/api";
import { DemoBand, OfflineBanner, OfflineState } from "@/components/ui";
import { useOnline } from "@/hooks/useOnline";
import { colors, motion, useReducedMotion } from "@/theme";

/**
 * Moldura global: faixa SIMULADO (modo demo) e estado offline.
 * Ao perder a ligação mostra o ecrã "Está sem Internet" (C-Estados); depois de "Ver dados guardados"
 * fica só a faixa "Sem ligação" com a hora da última cópia (apólice e avisos, em AsyncStorage).
 * Os ecrãs continuam montados por baixo: quando a ligação volta, a app fica onde estava.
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
    <SafeAreaView edges={["top"]} style={styles.root}>
      {API_MOCKING ? <DemoBand /> : null}
      {online === false && !showState ? <OfflineBanner savedAt={savedAt} /> : null}
      <View style={styles.body}>
        {children}
        {showState ? (
          <Animated.View style={[StyleSheet.absoluteFill, styles.overlay, { opacity: fade }]} accessibilityViewIsModal>
            <OfflineState savedAt={savedAt} retrying={retrying} onRetry={() => void retry()} onContinue={() => setDismissed(true)} />
          </Animated.View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  body: { flex: 1, backgroundColor: colors.bg },
  overlay: { backgroundColor: colors.bg },
});
