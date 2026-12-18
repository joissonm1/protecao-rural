import { useEffect, useState, type ReactNode } from "react";
import { Animated, Easing, type StyleProp, type ViewStyle } from "react-native";
import { useReducedMotion } from "@/theme";

/**
 * Entrada curta e igual em toda a app (decisão 146): aparece e sobe 8 pt em 280 ms, com um pequeno atraso por
 * ordem (`index`) para os blocos chegarem um a um. Só uma vez, sem ciclos; com «reduzir movimento» aparece logo.
 */
export function Reveal({ index = 0, style, children }: { index?: number; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const reduced = useReducedMotion();
  const [v] = useState(() => new Animated.Value(reduced ? 1 : 0));
  useEffect(() => {
    if (reduced) return;
    Animated.timing(v, { toValue: 1, duration: 280, delay: index * 50, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [v, reduced, index]);
  return (
    <Animated.View style={[style, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] }]}>
      {children}
    </Animated.View>
  );
}
