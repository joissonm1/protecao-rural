import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { API_MOCKING, useOfflineSavedAt } from "@/api";
import { DemoBand, OfflineBanner } from "@/components/ui";
import { useOnline } from "@/hooks/useOnline";
import { colors } from "@/theme";

/**
 * Moldura global: faixa SIMULADO (modo demo) e aviso offline com a hora da última cópia guardada
 * (apólice e avisos, em AsyncStorage).
 */
export function AppChrome({ children }: { children: ReactNode }) {
  const online = useOnline();
  const savedAt = useOfflineSavedAt();
  return (
    <SafeAreaView edges={["top"]} style={styles.root}>
      {API_MOCKING ? <DemoBand /> : null}
      {online === false ? <OfflineBanner savedAt={savedAt} /> : null}
      <View style={styles.body}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  body: { flex: 1, backgroundColor: colors.bg },
});
