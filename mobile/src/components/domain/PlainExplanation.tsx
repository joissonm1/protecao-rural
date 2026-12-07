import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ChevronDown, ChevronUp } from "lucide-react-native";
import type { PlainExplanation as Explanation } from "@shared/types";
import { calculationFormula, calculationRows, tidyPlainText } from "@shared/lib/copy/explanation";
import { colors, fonts, radius, TOUCH_MIN } from "@/theme";

/**
 * Duas camadas (RN-89): a frase simples do backend e, ao tocar em «Ver cálculo», os valores, as regras,
 * a fonte e o selo dos dados. Igual ao bloco da web (`PlainExplanationBlock`), com o mesmo texto partilhado.
 * `title={null}` e `bare`: dentro de outro cartão (C7).
 */
export function PlainExplanation({ explanation, title = "Em resumo", bare = false }: { explanation: Explanation; title?: string | null; bare?: boolean }) {
  const [open, setOpen] = useState(false);
  const rows = calculationRows(explanation);
  const formula = calculationFormula(explanation);
  const { rules } = explanation.calculation;
  const Chevron = open ? ChevronUp : ChevronDown;
  return (
    <View style={[styles.root, !bare && styles.card]} accessibilityLabel={title ?? "Explicação"}>
      {title ? <Text style={styles.caps}>{title}</Text> : null}
      <Text style={styles.summary}>{tidyPlainText(explanation.summary)}</Text>
      <View style={styles.box}>
        <Pressable
          onPress={() => setOpen((o) => !o)}
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          style={({ pressed }) => [styles.toggle, pressed && styles.pressed]}
        >
          <Text style={styles.toggleText}>Ver cálculo</Text>
          <Chevron size={20} color={colors.info} strokeWidth={1.75} />
        </Pressable>
        {open ? (
          <View style={styles.detail}>
            {rows.map((r) => (
              <View key={r.label} style={styles.row}>
                <Text style={styles.rowLabel}>{r.label}</Text>
                <Text style={styles.rowValue}>{r.value}</Text>
              </View>
            ))}
            {formula ? <Text style={styles.formula}>{formula}</Text> : null}
            {rules.length ? <Text style={styles.rules}>Regras aplicadas: {rules.join(", ")}</Text> : null}
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 10 },
  card: { padding: 16, borderRadius: radius.card, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, backgroundColor: colors.surface },
  caps: { fontFamily: fonts.bodySemibold, fontSize: 12, letterSpacing: 0.72, textTransform: "uppercase", color: colors.text2 },
  summary: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: colors.text },
  box: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.control },
  toggle: { minHeight: TOUCH_MIN, paddingHorizontal: 14, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  pressed: { backgroundColor: colors.primaryTint },
  toggleText: { fontFamily: fonts.bodySemibold, fontSize: 15, color: colors.info },
  detail: { gap: 8, paddingHorizontal: 14, paddingVertical: 12, borderTopWidth: 1, borderTopColor: colors.border },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  rowLabel: { flex: 1, fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.text2 },
  rowValue: { fontFamily: fonts.bodySemibold, fontSize: 14, lineHeight: 20, color: colors.text, fontVariant: ["tabular-nums"], textAlign: "right", flexShrink: 1 },
  formula: { fontFamily: fonts.mono, fontSize: 12, lineHeight: 18, color: colors.text, backgroundColor: colors.bg, borderRadius: radius.control, padding: 10 },
  rules: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16, color: colors.text2 },
});
