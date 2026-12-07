import { useEffect, useState } from "react";
import { Animated, Easing, Pressable, StyleSheet } from "react-native";
import { colors, useReducedMotion } from "@/theme";

const W = 50;
const H = 30;
const KNOB = 24;

/**
 * Interruptor próprio (decisão 132). O `Switch` do React Native no iOS 26 ficava fora do centro da linha
 * (o sistema mudou o tamanho e o RN ainda usa o antigo). Este tem o mesmo tamanho em todo o lado, área de
 * toque de 48 pt, papel "switch" para leitores de ecrã e movimento curto (desligado com "Reduzir movimento").
 */
export function Switch({ value, onValueChange, accessibilityLabel, disabled }: { value: boolean; onValueChange: (v: boolean) => void; accessibilityLabel: string; disabled?: boolean }) {
  const reduced = useReducedMotion();
  const [x] = useState(() => new Animated.Value(value ? 1 : 0));
  useEffect(() => {
    if (reduced) x.setValue(value ? 1 : 0);
    else Animated.timing(x, { toValue: value ? 1 : 0, duration: 180, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [value, reduced, x]);

  return (
    <Pressable
      onPress={() => onValueChange(!value)}
      disabled={disabled}
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value, disabled }}
      hitSlop={{ top: 9, bottom: 9, left: 6, right: 6 }}
      style={({ pressed }) => [disabled && { opacity: 0.5 }, pressed && { opacity: 0.85 }]}
    >
      <Animated.View style={[styles.track, { backgroundColor: x.interpolate({ inputRange: [0, 1], outputRange: [colors.disabledFg, colors.primary] }) }]}>
        <Animated.View style={[styles.knob, { transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [0, W - KNOB - 6] }) }] }]} />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: { width: W, height: H, borderRadius: H / 2, padding: 3, justifyContent: "center" },
  knob: { width: KNOB, height: KNOB, borderRadius: KNOB / 2, backgroundColor: colors.surface },
});
