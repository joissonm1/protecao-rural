import { useState, type ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import { colors, fonts, radius, TOUCH_MIN } from "@/theme";

export type ButtonVariant = "primary" | "secondary" | "tertiary" | "danger";

type Props = Omit<PressableProps, "children" | "style"> & {
  label: string;
  variant?: ButtonVariant;
  /** Verbo no gerúndio mostrado enquanto carrega (ex.: "A pagar…"). */
  loadingLabel?: string;
  loading?: boolean;
  icon?: ReactNode;
  /** Ocupa a largura toda (padrão nos ecrãs do cliente). */
  block?: boolean;
  size?: "md" | "sm";
  style?: StyleProp<ViewStyle>;
};

const palette: Record<ButtonVariant, { bg: string; bgPressed: string; fg: string; border: string }> = {
  primary: { bg: colors.primary, bgPressed: colors.primaryHover, fg: colors.surface, border: colors.primary },
  secondary: { bg: colors.surface, bgPressed: colors.primaryTint, fg: colors.primary, border: colors.primary },
  tertiary: { bg: "transparent", bgPressed: colors.primaryTint, fg: colors.primary, border: "transparent" },
  danger: { bg: colors.error, bgPressed: colors.errorFg, fg: colors.surface, border: colors.error },
};

/** Botão do DS (skill §9): primário, secundário (contorno), terciário (texto), perigo. Altura mínima 48. */
export function Button({
  label,
  variant = "primary",
  loadingLabel,
  loading = false,
  disabled,
  icon,
  block = true,
  size = "md",
  style,
  ...rest
}: Props) {
  const [focused, setFocused] = useState(false);
  const inactive = Boolean(disabled) || loading;
  const p = palette[variant];
  const isDisabledLook = Boolean(disabled) && !loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={loading ? (loadingLabel ?? label) : label}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      hitSlop={size === "sm" ? 4 : 0}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => [
        styles.base,
        size === "sm" && styles.sm,
        block && styles.block,
        { backgroundColor: p.bg, borderColor: p.border },
        pressed && { backgroundColor: p.bgPressed },
        isDisabledLook && styles.disabled,
        focused && styles.focus,
        style,
      ]}
      {...rest}
    >
      <View style={styles.row}>
        {loading ? <ActivityIndicator size="small" color={p.fg} /> : icon}
        <Text
          style={[styles.label, size === "sm" && styles.labelSm, { color: isDisabledLook ? colors.disabledFg : p.fg }]}
          numberOfLines={2}
        >
          {loading ? (loadingLabel ?? label) : label}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: TOUCH_MIN,
    paddingHorizontal: 20,
    borderRadius: radius.control,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  sm: { minHeight: 40, paddingHorizontal: 14 },
  block: { alignSelf: "stretch" },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  label: { fontFamily: fonts.bodySemibold, fontSize: 16, lineHeight: 20, textAlign: "center" },
  labelSm: { fontSize: 14 },
  disabled: { backgroundColor: colors.disabledBg, borderColor: colors.disabledBg },
  focus: { outlineColor: colors.info, outlineWidth: 2, outlineOffset: 2, outlineStyle: "solid" },
});
