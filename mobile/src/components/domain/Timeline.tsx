import { StyleSheet, Text, View } from "react-native";
import { Check } from "@/components/icons";
import type { ClientPolicy } from "@shared/types";
import { formatDateWat } from "@/lib/dates";
import { colors, fonts } from "@/theme";

/** "Onde estamos" (C5): apólice → monitorização → avaliação → pagamento. Dados de `policy.timeline`. */
export function Timeline({ steps }: { steps: ClientPolicy["timeline"] }) {
  return (
    <View accessibilityRole="list">
      {steps.map((s, i) => {
        const done = s.state === "FEITO";
        const current = s.state === "ACTUAL";
        const last = i === steps.length - 1;
        const stateWord = done ? "feito" : current ? "a decorrer" : "por fazer";
        return (
          <View key={s.step} style={styles.row} accessible accessibilityLabel={`${s.label}, ${stateWord}${s.at ? `, ${formatDateWat(s.at)}` : ""}`}>
            <View style={styles.rail}>
              <View style={[styles.dot, done && styles.dotDone, current && styles.dotCurrent]}>
                {done ? <Check size={14} color={colors.surface} strokeWidth={3} /> : null}
              </View>
              {!last ? <View style={[styles.line, done && { backgroundColor: colors.primary }]} /> : null}
            </View>
            <View style={[styles.body, !last && { paddingBottom: 14 }]}>
              <Text style={[styles.label, s.state === "POR_FAZER" && { color: colors.text2 }]}>{s.label}</Text>
              {s.at ? <Text style={styles.at}>{formatDateWat(s.at)}</Text> : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 12 },
  rail: { alignItems: "center" },
  dot: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: colors.border, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center" },
  dotDone: { backgroundColor: colors.primary, borderColor: colors.primary },
  /** Hoje: disco ouro com anel ouro claro, sem pulsar (decisão 145). */
  dotCurrent: { backgroundColor: colors.accent, borderColor: "rgba(154,201,62,0.35)", borderWidth: 6, width: 28, height: 28, borderRadius: 14, marginLeft: -2 },
  line: { flex: 1, width: 2, minHeight: 18, backgroundColor: colors.border },
  body: { flex: 1, paddingTop: 2 },
  label: { fontFamily: fonts.bodySemibold, fontSize: 16, color: colors.text },
  at: { fontFamily: fonts.body, fontSize: 14, color: colors.text2, fontVariant: ["tabular-nums"] },
});
