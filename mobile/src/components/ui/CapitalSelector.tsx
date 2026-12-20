import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Kz } from "@shared/types";
import { colors, fonts, radius } from "@/theme";
import { formatKzApp } from "@/lib/money";

/**
 * Selector de capital (skill §9): opções de rádio em vez de um campo livre, numa só fila compacta (decisão 186:
 * os cartões grandes ocupavam meio ecrã). As opções vêm do produto activo (`ActiveProduct.capitalOptions`).
 * Com mais de 3 opções passam à linha seguinte.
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
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={styles.group}
    >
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
                pressed &&
                  !selected && { backgroundColor: colors.surfaceMuted },
              ]}
            >
              <Text
                style={[styles.value, selected && styles.valueOn]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.75}
              >
                {formatKzApp(opt)}
              </Text>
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
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  card: {
    flexGrow: 1,
    flexBasis: "30%",
    minHeight: 52,
    paddingHorizontal: 8,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  cardSelected: {
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: colors.primaryTint,
  },
  value: {
    fontFamily: fonts.bodySemibold,
    fontSize: 16,
    color: colors.text,
    fontVariant: ["tabular-nums"],
  },
  valueOn: { fontFamily: fonts.bodyBold, color: colors.primary },
});
