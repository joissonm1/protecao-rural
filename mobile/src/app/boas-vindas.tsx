import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Image,
  type ImageSourcePropType,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/ui";
import { Symbol } from "@/components/brand/Symbol";
import { LanguagePicker } from "@/components/brand/LanguagePicker";
import { setPref } from "@/lib/prefs";
import { colors, fonts, radius, useReducedMotion } from "@/theme";
import { useTopInset } from "@/components/shell/insets";
import { useSession } from "@/api";
import { homeAfterLogin } from "@/lib/navigation";
import { useT, type MsgKey } from "@/i18n";

type Slide = { photo: ImageSourcePropType; title: MsgKey; text: MsgKey; alt: string };

/**
 * Introdução (decisões 114 e 141): três ideias, cada uma com uma fotografia real de campo (Unsplash, créditos
 * em assets/fotos/CREDITOS.md) e um painel verde-escuro com o texto. Sem números nem termos técnicos.
 */
const slides: Slide[] = [
  { photo: require("../../assets/fotos/lavras.jpg"), title: "welcome.1.title", text: "welcome.1.text", alt: "Lavras de milho e hortícolas em fila" },
  { photo: require("../../assets/fotos/chuva.jpg"), title: "welcome.2.title", text: "welcome.2.text", alt: "Nuvens de chuva sobre a savana" },
  { photo: require("../../assets/fotos/graos.jpg"), title: "welcome.3.title", text: "welcome.3.text", alt: "Mãos com grão colhido" },
];

/** Introdução no primeiro arranque. Volta a abrir em Perfil → "Ver a introdução outra vez". */
export default function BoasVindas() {
  const session = useSession();
  const { t } = useT();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const top = useTopInset();
  const reduce = useReducedMotion();
  const scroller = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [page, setPage] = useState(0);
  const rise = useState(() => slides.map(() => new Animated.Value(0)))[0];

  useEffect(() => {
    if (reduce) return void rise[page].setValue(1);
    Animated.timing(rise[page], { toValue: 1, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [page, rise, reduce]);

  async function finish() {
    await setPref("onboardingDone", true);
    if (session) {
      if (router.canGoBack()) router.back();
      else router.replace(await homeAfterLogin());
      return;
    }
    router.replace("/entrar");
  }

  function next() {
    if (page === slides.length - 1) return void finish();
    scroller.current?.scrollTo({ x: (page + 1) * width, animated: !reduce });
    setPage(page + 1);
  }

  const photoH = Math.round(height * 0.56);

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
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
        style={StyleSheet.absoluteFill}
      >
        {slides.map((s, i) => {
          const v = rise[i];
          return (
            <View key={s.title} style={{ width, height }}>
              <Image source={s.photo} style={{ width, height: photoH }} resizeMode="cover" accessibilityLabel={s.alt} />
              <View style={[styles.panel, { paddingBottom: insets.bottom + 132 }]}>
                <Animated.Text
                  style={[styles.title, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }] }]}
                >
                  {t(s.title)}
                </Animated.Text>
                <Animated.Text style={[styles.text, { opacity: v }]}>{t(s.text)}</Animated.Text>
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* Barra de cima, por cima da fotografia */}
      <View style={[styles.top, { paddingTop: top + 8 }]} pointerEvents="box-none">
        <View style={styles.brandChip}>
          <Symbol size={22} tone="onDark" />
          <Text style={styles.brand}>Protecção Rural</Text>
        </View>
        <LanguagePicker tone="onPhoto" />
      </View>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 20 }]}>
        <View style={styles.row}>
          <View style={styles.dots} accessibilityLabel={`Passo ${page + 1} de ${slides.length}`}>
            {slides.map((_, i) => (
              <View key={i} style={[styles.dot, i === page && styles.dotOn]} />
            ))}
          </View>
          {page < slides.length - 1 ? (
            <Pressable onPress={finish} hitSlop={12} accessibilityRole="button" accessibilityLabel="Saltar a introdução" style={styles.skipBtn}>
              <Text style={styles.skip}>{t("common.skip")}</Text>
            </Pressable>
          ) : null}
        </View>
        <Button variant="harvest" label={page === slides.length - 1 ? t("common.start") : t("common.next")} onPress={next} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.primaryDeep },
  panel: {
    flex: 1,
    marginTop: -28,
    backgroundColor: colors.primaryDeep,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 28,
    paddingTop: 32,
  },
  title: { fontFamily: fonts.displayBold, fontSize: 32, lineHeight: 38, color: colors.surface },
  text: { fontFamily: fonts.body, fontSize: 17, lineHeight: 26, color: colors.textOnDark, marginTop: 14, maxWidth: 420 },
  top: { position: "absolute", left: 0, right: 0, flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16 },
  brandChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.primaryDeep,
    paddingLeft: 10,
    paddingRight: 14,
    paddingVertical: 8,
    borderRadius: radius.chip,
  },
  brand: { fontFamily: fonts.displayBold, fontSize: 15, color: colors.surface },
  bottom: { position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: 28, gap: 20 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 48 },
  dots: { flexDirection: "row", gap: 8 },
  dot: { width: 8, height: 8, borderRadius: radius.chip, backgroundColor: "rgba(255,255,255,0.3)" },
  dotOn: { width: 28, backgroundColor: colors.accent },
  skipBtn: { minHeight: 48, justifyContent: "center", paddingHorizontal: 4 },
  skip: { fontFamily: fonts.bodySemibold, fontSize: 16, color: colors.textOnDark },
});
