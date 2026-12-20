import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Minus, Plus } from "@/components/icons";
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
  // Decisão 201: valor livre entre o mínimo e o máximo do produto (RN-07), com − e +, campo e atalhos.
  const min = options[0] ?? 0;
  const max = options[options.length - 1] ?? min;
  const step = 5000;
  const [text, setText] = useState(value ? String(value) : "");
  useEffect(() => setText(value ? String(value) : ""), [value]);
  const clamp = (v: number) => Math.min(max, Math.max(min, Math.round(v / 1000) * 1000));
  const current = value ?? max;
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={styles.group}
    >
      <Text style={styles.legend}>{label}</Text>
      {min < max ? (
        <View style={styles.stepper}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Menos 5 000 Kz"
            disabled={current <= min}
            onPress={() => onChange(clamp(current - step))}
            style={[styles.stepBtn, current <= min && styles.stepOff]}
          >
            <Minus size={22} color={colors.primary} strokeWidth={1.75} />
          </Pressable>
          <View style={styles.inputWrap}>
            <TextInput
              accessibilityLabel="Capital seguro em kwanzas"
              keyboardType="number-pad"
              value={text}
              onChangeText={(t) => {
                const raw = t.replace(/\D/g, "");
                setText(raw);
                const n = Number(raw);
                if (raw && n >= min && n <= max) onChange(n);
              }}
              onEndEditing={() => onChange(clamp(Number(text) || min))}
              style={styles.input}
            />
            <Text style={styles.inputUnit}>Kz</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Mais 5 000 Kz"
            disabled={current >= max}
            onPress={() => onChange(clamp(current + step))}
            style={[styles.stepBtn, current >= max && styles.stepOff]}
          >
            <Plus size={22} color={colors.primary} strokeWidth={1.75} />
          </Pressable>
        </View>
      ) : null}
      {min < max ? (
        <Text style={styles.limits}>
          Entre {formatKzApp(min)} e {formatKzApp(max)}
        </Text>
      ) : null}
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
  stepper: { flexDirection: "row", alignItems: "center", gap: 8 },
  stepBtn: {
    width: 52,
    height: 52,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  stepOff: { opacity: 0.4 },
  inputWrap: {
    flex: 1,
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: colors.primaryTint,
    paddingHorizontal: 14,
  },
  input: {
    flex: 1,
    fontFamily: fonts.bodyBold,
    fontSize: 22,
    color: colors.primary,
    fontVariant: ["tabular-nums"],
  },
  inputUnit: { fontFamily: fonts.bodySemibold, fontSize: 15, color: colors.text2 },
  limits: { fontFamily: fonts.body, fontSize: 13, color: colors.text2 },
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
