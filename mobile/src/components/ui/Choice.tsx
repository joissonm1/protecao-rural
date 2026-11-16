import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Check } from "lucide-react-native";
import { colors, fonts, radius, TOUCH_MIN } from "@/theme";

/** Opção de rádio em cartão (C4 "Pagar com", C8 "O que aconteceu?"). */
export function RadioCard({ label, selected, onPress, children }: { label: string; selected: boolean; onPress: () => void; children?: ReactNode }) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.card, selected && styles.cardOn, pressed && !selected && { backgroundColor: colors.surfaceMuted }]}
    >
      <View style={[styles.radio, selected && { borderColor: colors.primary }]}>{selected ? <View style={styles.dot} /> : null}</View>
      <View style={styles.flex}>
        <Text style={styles.label}>{label}</Text>
        {children}
      </View>
    </Pressable>
  );
}

/** Caixa de confirmação com texto ao lado (C4 "Li e aceito…"). */
export function Checkbox({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      onPress={() => onChange(!checked)}
      style={({ pressed }) => [styles.check, pressed && { backgroundColor: colors.surfaceMuted }]}
    >
      <View style={[styles.box, checked && styles.boxOn]}>{checked ? <Check size={16} color={colors.surface} strokeWidth={3} /> : null}</View>
      <Text style={[styles.flex, styles.checkText]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: TOUCH_MIN + 8,
    padding: 14,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  cardOn: { borderWidth: 2, borderColor: colors.primary, backgroundColor: colors.primaryTint },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.text3, alignItems: "center", justifyContent: "center" },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
  flex: { flex: 1 },
  label: { fontFamily: fonts.bodySemibold, fontSize: 16, lineHeight: 22, color: colors.text },
  check: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
    minHeight: TOUCH_MIN,
    padding: 14,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  box: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: colors.text3, alignItems: "center", justifyContent: "center", marginTop: 1 },
  boxOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  checkText: { fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.text },
});
