import { useEffect, useState, type ReactNode } from "react";
import { Animated, type StyleProp, type ViewStyle } from "react-native";
import { motion, useReducedMotion } from "@/theme/motion";

type Props = {
  children: ReactNode;
  /** Atraso em ms (usar `index * motion.stagger` para entrar em sequência). */
  delay?: number;
  /** "rise": aparece a subir 12 px. "pop": aparece a crescer (ícones de sucesso e de estado). */
  variant?: "rise" | "pop";
  style?: StyleProp<ViewStyle>;
};

/** Entrada suave de um bloco quando o ecrã abre. Respeita "Reduzir movimento". */
export function FadeIn({ children, delay = 0, variant = "rise", style }: Props) {
  const reduced = useReducedMotion();
  const [v] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (reduced) {
      v.setValue(1);
      return;
    }
    const anim =
      variant === "pop"
        ? Animated.spring(v, { toValue: 1, delay, friction: 6, tension: 120, useNativeDriver: true })
        : Animated.timing(v, { toValue: 1, delay, duration: motion.slow, easing: motion.easeOut, useNativeDriver: true });
    anim.start();
    return () => anim.stop();
  }, [reduced, delay, variant, v]);

  const transform =
    variant === "pop"
      ? [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }]
      : [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }];
  const opacity = v.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: "clamp" });

  return <Animated.View style={[style, { opacity, transform }]}>{children}</Animated.View>;
}
