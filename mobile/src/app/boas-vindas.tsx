import { useEffect, useRef, useState } from "react";
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CloudRain, MapPin, Smartphone, type LucideIcon } from "lucide-react-native";
import { Button } from "@/components/ui";
import { setPref } from "@/lib/prefs";
import { colors, fonts, radius, contentColumn } from "@/theme";
import { useTopInset } from "@/components/shell/insets";
import { useSession } from "@/api";
import { homeAfterLogin } from "@/lib/navigation";

type Slide = { icon: LucideIcon; tint: string; title: string; text: string };

/** Três ideias, sem números nem termos técnicos (decisão 114). */
const slides: Slide[] = [
  {
    icon: MapPin,
    tint: colors.successBg,
    title: "Proteja a sua lavra",
    text: "Marque a lavra no mapa e escolha a protecção. Leva dois minutos.",
  },
  {
    icon: CloudRain,
    tint: colors.infoBg,
    title: "Nós medimos a chuva",
    text: "Vemos a chuva da sua zona por satélite. Não precisa de chamar ninguém à lavra.",
  },
  {
    icon: Smartphone,
    tint: colors.primaryTint,
    title: "Recebe no telemóvel",
    text: "Se a chuva faltar, o dinheiro chega à sua carteira móvel. Avisamos por SMS.",
  },
];

/** Introdução no primeiro arranque. Volta a abrir em Perfil → "Ver a introdução outra vez". */
export default function BoasVindas() {
  const session = useSession();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const top = useTopInset();
  const scroller = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [page, setPage] = useState(0);
  const pop = useState(() => slides.map(() => new Animated.Value(0)))[0];

  useEffect(() => {
    Animated.timing(pop[page], { toValue: 1, duration: 220, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [page, pop]);

  async function finish() {
    await setPref("onboardingDone", true);
    // Aberta outra vez a partir do Perfil (com sessão): volta para trás, não para o registo.
    if (session) {
      if (router.canGoBack()) router.back();
      else router.replace(await homeAfterLogin());
      return;
    }
    router.replace("/entrar"); // o Entrar escolhe o modo (registo só para quem nunca entrou neste telemóvel)
  }

  function next() {
    if (page === slides.length - 1) return void finish();
    scroller.current?.scrollTo({ x: (page + 1) * width, animated: true });
    setPage(page + 1);
  }

  return (
    <View style={[styles.root, { paddingTop: top + 8, paddingBottom: insets.bottom + 20 }]}>
      <View style={[styles.top, contentColumn]}>
        <Text style={styles.brand}>
          NOSSA <Text style={styles.brandSoft}>Protecção Rural</Text>
        </Text>
        {page < slides.length - 1 ? (
          <Pressable onPress={finish} hitSlop={12} accessibilityRole="button" accessibilityLabel="Saltar a introdução">
            <Text style={styles.skip}>Saltar</Text>
          </Pressable>
        ) : null}
      </View>

      <ScrollView
        ref={scroller}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={(e) => {
          const p = Math.round(e.nativeEvent.contentOffset.x / width);
          if (p !== page && p >= 0 && p < slides.length) setPage(p);
        }}
        scrollEventThrottle={32}
      >
        {slides.map((s, i) => {
          const Icon = s.icon;
          const v = pop[i];
          return (
            <View key={s.title} style={[styles.slide, { width }]} accessible accessibilityLabel={`${s.title}. ${s.text}`}>
              <Animated.View
                style={[
                  styles.halo,
                  { backgroundColor: s.tint },
                  { opacity: v, transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) }] },
                ]}
              >
                <View style={styles.iconCircle}>
                  <Icon size={56} color={colors.primary} strokeWidth={1.5} />
                </View>
              </Animated.View>
              <Animated.Text
                style={[
                  styles.title,
                  { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] },
                ]}
              >
                {s.title}
              </Animated.Text>
              <Animated.Text style={[styles.text, { opacity: v }]}>{s.text}</Animated.Text>
            </View>
          );
        })}
      </ScrollView>

      <View style={[styles.bottom, contentColumn]}>
        <View style={styles.dots} accessibilityLabel={`Passo ${page + 1} de ${slides.length}`}>
          {slides.map((_, i) => (
            <Dot key={i} active={i === page} />
          ))}
        </View>
        <Button label={page === slides.length - 1 ? "Começar" : "Seguinte"} onPress={next} />
      </View>
    </View>
  );
}

function Dot({ active }: { active: boolean }) {
  const w = useState(() => new Animated.Value(active ? 1 : 0))[0];
  useEffect(() => {
    Animated.timing(w, { toValue: active ? 1 : 0, duration: 250, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [active, w]);
  return (
    <Animated.View
      style={[
        styles.dot,
        {
          width: w.interpolate({ inputRange: [0, 1], outputRange: [8, 28] }),
          backgroundColor: w.interpolate({ inputRange: [0, 1], outputRange: [colors.border, colors.primary] }),
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  top: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 24, minHeight: 48 },
  brand: { fontFamily: fonts.displayBold, fontSize: 16, color: colors.primary },
  brandSoft: { fontFamily: fonts.display, color: colors.secondary },
  skip: { fontFamily: fonts.bodySemibold, fontSize: 16, color: colors.text2 },
  slide: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 32 },
  halo: { width: 220, height: 220, borderRadius: 110, alignItems: "center", justifyContent: "center", marginBottom: 40 },
  iconCircle: {
    width: 124,
    height: 124,
    borderRadius: 62,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontFamily: fonts.displayBold, fontSize: 28, lineHeight: 34, color: colors.text, textAlign: "center" },
  text: { fontFamily: fonts.body, fontSize: 17, lineHeight: 26, color: colors.text2, textAlign: "center", marginTop: 12, maxWidth: 320 },
  bottom: { paddingHorizontal: 24, gap: 24 },
  dots: { flexDirection: "row", justifyContent: "center", gap: 8 },
  dot: { height: 8, borderRadius: radius.chip },
});
