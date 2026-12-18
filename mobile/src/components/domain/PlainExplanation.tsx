import { useState } from "react";
import { LayoutAnimation, Pressable, StyleSheet, Text, View } from "react-native";
import { ChevronDown, ClipboardCheck } from "@/components/icons";
import type { PlainExplanation as Explanation } from "@shared/types";
import { calculationFormula, calculationRows, tidyPlainText } from "@shared/lib/copy/explanation";
import { colors, fonts, radius, TOUCH_MIN, useReducedMotion } from "@/theme";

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
  const reduced = useReducedMotion();
  return (
    <View style={[styles.root, !bare && styles.card]} accessibilityLabel={title ?? "Explicação"}>
      {title ? <Text style={styles.caps}>{title}</Text> : null}
      <Text style={styles.summary}>{tidyPlainText(explanation.summary)}</Text>
      <View style={styles.box}>
        <Pressable
          onPress={() => {
            if (!reduced) LayoutAnimation.configureNext(LayoutAnimation.create(220, "easeInEaseOut", "opacity"));
            setOpen((o) => !o);
          }}
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          style={({ pressed }) => [styles.toggle, pressed && styles.pressed]}
        >
          <View style={styles.toggleIcon}>
            <ClipboardCheck size={18} color={colors.sand} duotoneColor={colors.accent} duotoneOpacity={0.9} />
          </View>
          <Text style={styles.toggleText}>{open ? "Esconder o cálculo" : "Ver cálculo"}</Text>
          <View style={open ? styles.chevOpen : undefined}>
            <ChevronDown size={20} color={colors.text} />
          </View>
        </Pressable>
        {open ? (
          <View style={styles.detail}>
            {rows.map((r, i) => (
              <View key={r.label} style={[styles.row, i > 0 && styles.rowLine]}>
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
  root: { gap: 12 },
  card: { padding: 20, borderRadius: radius.md, backgroundColor: colors.surface },
  caps: { fontFamily: fonts.bodyBold, fontSize: 13, letterSpacing: 1, textTransform: "uppercase", color: colors.text2 },
  summary: { fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.text },
  box: { borderRadius: radius.sm, backgroundColor: colors.bg, overflow: "hidden" },
  toggle: { minHeight: TOUCH_MIN + 4, paddingHorizontal: 12, gap: 12, flexDirection: "row", alignItems: "center" },
  toggleIcon: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" },
  pressed: { backgroundColor: colors.primaryTint },
  toggleText: { flex: 1, fontFamily: fonts.bodyBold, fontSize: 15, color: colors.text },
  chevOpen: { transform: [{ rotate: "180deg" }] },
  detail: { gap: 0, paddingHorizontal: 16, paddingBottom: 14 },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 12, paddingVertical: 10 },
  rowLine: { borderTopWidth: 1, borderStyle: "dashed", borderTopColor: "rgba(30,77,43,0.2)" },
  rowLabel: { flex: 1, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.text2 },
  rowValue: { fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 20, color: colors.text, fontVariant: ["tabular-nums"], textAlign: "right", flexShrink: 1 },
  formula: { fontFamily: fonts.mono, fontSize: 13, lineHeight: 19, color: colors.text, backgroundColor: colors.surface, borderRadius: radius.xs, padding: 12, marginTop: 6 },
  rules: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.text2, marginTop: 8 },
});
