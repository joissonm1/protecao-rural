import { useEffect, useState } from "react";
import { AccessibilityInfo, Animated, StyleSheet, type DimensionValue } from "react-native";
import { colors, radius } from "@/theme";

/** Bloco de carregamento. Pulsação curta; parada se o utilizador pedir menos movimento. */
export function Skeleton({ width = "100%", height = 16, rounded = radius.control }: { width?: DimensionValue; height?: number; rounded?: number }) {
  const [opacity] = useState(() => new Animated.Value(1));

  useEffect(() => {
    let loop: Animated.CompositeAnimation | null = null;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (reduce) return;
      loop = Animated.loop(
        Animated.sequence([
          Animated.timing(opacity, { toValue: 0.5, duration: 700, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        ]),
      );
      loop.start();
    });
    return () => loop?.stop();
  }, [opacity]);

  return (
    <Animated.View
      accessibilityLabel="A carregar"
      style={[styles.base, { width, height, borderRadius: rounded, opacity }]}
    />
  );
}

const styles = StyleSheet.create({ base: { backgroundColor: colors.disabledBg } });
