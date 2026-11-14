import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Kz } from "@shared/types";
import { colors, fonts, radius } from "@/theme";
import { formatKzApp } from "@/lib/money";

/**
 * Selector de capital (skill §9): 2 cartões grandes de rádio em vez de um campo livre.
 * As opções vêm do produto activo (`ActiveProduct.capitalOptions`), nunca escritas aqui.
 */
export function CapitalSelector({
  options,
  value,
  onChange,
  label = "Quanto quer proteger?",
}: {
  options: Kz[];
  value: Kz | null;
  onChange: (v: Kz) => void;
  label?: string;
}) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.group}>
      <Text style={styles.legend}>{label}</Text>
      <View style={styles.row}>
        {options.map((opt) => {
          const selected = opt === value;
          return (
            <Pressable
              key={opt}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={formatKzApp(opt)}
              onPress={() => onChange(opt)}
              style={({ pressed }) => [
                styles.card,
                selected && styles.cardSelected,
                pressed && !selected && { backgroundColor: colors.surfaceMuted },
              ]}
            >
              <View style={[styles.radio, selected && styles.radioOn]}>{selected ? <View style={styles.dot} /> : null}</View>
              <Text style={[styles.value, selected && { color: colors.primary }]}>{formatKzApp(opt)}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: 8 },
  legend: { fontFamily: fonts.bodySemibold, fontSize: 14, color: colors.text },
  row: { flexDirection: "row", gap: 12 },
  card: {
    flex: 1,
    minHeight: 88,
    padding: 14,
    gap: 10,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  cardSelected: { borderWidth: 2, borderColor: colors.primary, backgroundColor: colors.primaryTint },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.text3,
    alignItems: "center",
    justifyContent: "center",
  },
  radioOn: { borderColor: colors.primary },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
  value: { fontFamily: fonts.bodyBold, fontSize: 22, color: colors.text, fontVariant: ["tabular-nums"] },
});
