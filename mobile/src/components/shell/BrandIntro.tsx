import { useEffect, useState } from "react";
import { AccessibilityInfo, Animated, Easing, StyleSheet, Text, View } from "react-native";
import { Symbol } from "@/components/brand/Symbol";
import { colors, fonts } from "@/theme";

/**
 * Abertura animada (decisões 114 e 141): o símbolo próprio (gota + espiga) cresce e aparece, depois o nome,
 * e o ecrã desvanece para a app. ~1,4 s. A NOSSA aparece só como selo («um produto NOSSA Seguros»). Com "Reduzir movimento" ligado, não aparece.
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
        <Symbol size={96} tone="onDark" />
      </Animated.View>
      <Animated.View style={[styles.textWrap, { opacity: text, transform: [{ translateY: text.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }]}>
        {/* Logótipo da NOSSA: «NOSSA» no verde-lima, «SEGUROS» espaçado (decisão 156). */}
        <Text style={styles.nossa}>NOSSA</Text>
        <Text style={styles.seguros}>SEGUROS</Text>
        <Text style={styles.brand}>Protecção Rural</Text>
        <Text style={styles.product}>A chuva falha, a sua colheita não fica sem nada.</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { backgroundColor: colors.primaryDeep, alignItems: "center", justifyContent: "center", zIndex: 100 },
  textWrap: { alignItems: "center", marginTop: 20 },
  nossa: { fontFamily: fonts.displayBold, fontSize: 40, letterSpacing: 1, color: colors.accent },
  seguros: { fontFamily: fonts.bodySemibold, fontSize: 13, letterSpacing: 7, color: colors.surface, marginTop: 2, marginLeft: 7 },
  brand: { fontFamily: fonts.displayBold, fontSize: 22, color: colors.surface, marginTop: 18 },
  product: { fontFamily: fonts.body, fontSize: 15, color: colors.textOnDark, marginTop: 8, textAlign: "center", paddingHorizontal: 40 },
});
