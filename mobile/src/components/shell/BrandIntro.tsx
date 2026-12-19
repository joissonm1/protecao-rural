import { useEffect, useState } from "react";
import { AccessibilityInfo, Animated, Easing, Image, StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "@/theme";

/**
 * Abertura animada (decisão 114): símbolo da NOSSA cresce e aparece, depois o nome, e o ecrã desvanece
 * para a app. ~1,4 s. Com "Reduzir movimento" ligado, não aparece.
 */
export function BrandIntro() {
  const [done, setDone] = useState(false);
  const mark = useState(() => new Animated.Value(0))[0];
  const text = useState(() => new Animated.Value(0))[0];
  const out = useState(() => new Animated.Value(1))[0];

  useEffect(() => {
    let cancelled = false;
    void AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled) return;
      if (reduce) {
        setDone(true);
        return;
      }
      Animated.sequence([
        Animated.timing(mark, { toValue: 1, duration: 520, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(text, { toValue: 1, duration: 360, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.delay(320),
        Animated.timing(out, { toValue: 0, duration: 320, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
      ]).start(() => setDone(true));
    });
    return () => {
      cancelled = true;
    };
  }, [mark, text, out]);

  if (done) return null;

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.root, { opacity: out }]} pointerEvents="none" accessibilityElementsHidden>
      <Animated.View style={{ opacity: mark, transform: [{ scale: mark.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) }] }}>
        <Image source={require("../../../assets/nossa-mark.png")} style={styles.mark} accessibilityLabel="Símbolo da NOSSA Protecção Rural" />
      </Animated.View>
      <Animated.View style={[styles.textWrap, { opacity: text, transform: [{ translateY: text.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }]}>
        <Text style={styles.brand}>
          NOSSA <Text style={styles.brandSoft}>Seguros</Text>
        </Text>
        <Text style={styles.product}>Protecção Rural</Text>
      </Animated.View>
      <View style={styles.foot}>
        <Text style={styles.footText}>Seguro agrícola paramétrico</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { backgroundColor: colors.primaryDeep, alignItems: "center", justifyContent: "center", zIndex: 100 },
  mark: { width: 88, height: 88, borderRadius: 20 },
  textWrap: { alignItems: "center", marginTop: 20 },
  brand: { fontFamily: fonts.displayBold, fontSize: 24, color: colors.surface, letterSpacing: 1 },
  brandSoft: { fontFamily: fonts.display, color: colors.accent },
  product: { fontFamily: fonts.bodySemibold, fontSize: 15, color: colors.textOnDark, marginTop: 4 },
  foot: { position: "absolute", bottom: 56 },
  footText: { fontFamily: fonts.body, fontSize: 13, color: colors.textOnDark },
});
