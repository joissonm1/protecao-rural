import { useState, type ReactNode } from "react";
import { ActivityIndicator, Animated, Pressable, StyleSheet, Text, View, type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import { colors, fonts, radius, TOUCH_MIN } from "@/theme";
import { motion, useReducedMotion } from "@/theme/motion";

/** Pressable animável: a escala ao tocar corre no driver nativo. O estilo é um array (não função) por isso. */
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** `harvest`: ouro do grão sobre fundos escuros e fotografias (decisão 141). Texto verde-escuro, 8,7:1. */
export type ButtonVariant = "primary" | "secondary" | "tertiary" | "danger" | "harvest";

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
  harvest: { bg: colors.accent, bgPressed: colors.earthTint, fg: colors.primaryInk, border: colors.accent },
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
  onPressIn,
  onPressOut,
  ...rest
}: Props) {
  const [focused, setFocused] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [scale] = useState(() => new Animated.Value(1));
  const reduced = useReducedMotion();
  const animateTo = (toValue: number) => {
    if (reduced) return;
    Animated.spring(scale, { toValue, speed: 40, bounciness: 0, useNativeDriver: true }).start();
  };
  const inactive = Boolean(disabled) || loading;
  const p = palette[variant];
  const isDisabledLook = Boolean(disabled) && !loading;

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={loading ? (loadingLabel ?? label) : label}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      hitSlop={size === "sm" ? 4 : 0}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onPressIn={(e) => {
        setPressed(true);
        animateTo(motion.pressScale);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        setPressed(false);
        animateTo(1);
        onPressOut?.(e);
      }}
      style={[
        styles.base,
        size === "sm" && styles.sm,
        block && styles.block,
        { backgroundColor: p.bg, borderColor: p.border },
        pressed && { backgroundColor: p.bgPressed },
        isDisabledLook && styles.disabled,
        focused && styles.focus,
        style,
        { transform: [{ scale }] },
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
    </AnimatedPressable>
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
