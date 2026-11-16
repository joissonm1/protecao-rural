import { StyleSheet, Text, View } from "react-native";
import type { Mm } from "@shared/types";
import { colors, fonts } from "@/theme";

/**
 * Medidor de chuva (skill §9, C5): barra com a chuva acumulada, marcadores E e T com etiqueta escrita
 * e a chuva normal até à data. Escala 0 → max(450, T + 140, chuva).
 */
export function RainGauge({ rainMm, normalMm, triggerMm, exitMm }: { rainMm: Mm; normalMm: Mm; triggerMm: Mm; exitMm: Mm }) {
  const max = Math.max(450, triggerMm + 140, Math.ceil(rainMm / 50) * 50);
  const pct = (v: number) => `${Math.min(100, Math.max(0, (v / max) * 100))}%` as const;
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Chuva ${Math.round(rainMm)} mm. Normal até hoje ${Math.round(normalMm)} mm. Limite ${triggerMm} mm. Paga tudo abaixo de ${exitMm} mm.`}
      style={styles.wrap}
    >
      <View style={styles.track}>
        <View style={[styles.fill, { width: pct(rainMm) }]} />
        <View style={[styles.mark, { left: pct(exitMm), backgroundColor: colors.error }]} />
        <View style={[styles.mark, { left: pct(triggerMm), backgroundColor: colors.warning }]} />
        <View style={[styles.normal, { left: pct(normalMm) }]} />
      </View>
      <View style={styles.labels}>
        <Text style={styles.l}>0</Text>
        <Text style={[styles.l, { color: colors.error }]}>{exitMm} mm · paga tudo</Text>
        <Text style={[styles.l, { color: colors.warning }]}>{triggerMm} mm · limite</Text>
        <Text style={styles.l}>{max}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  track: { height: 14, borderRadius: 999, backgroundColor: colors.primaryTint, overflow: "visible" },
  fill: { position: "absolute", left: 0, top: 0, bottom: 0, borderRadius: 999, backgroundColor: colors.chartRain },
  mark: { position: "absolute", top: -4, width: 3, height: 22, marginLeft: -1.5, borderRadius: 2 },
  normal: { position: "absolute", top: -2, width: 2, height: 18, marginLeft: -1, backgroundColor: colors.chartNormal },
  labels: { flexDirection: "row", justifyContent: "space-between" },
  l: { fontFamily: fonts.bodySemibold, fontSize: 12, color: colors.text2, fontVariant: ["tabular-nums"] },
});
