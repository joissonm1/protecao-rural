import { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View, type ScrollViewInstance } from "react-native";
import { router, useFocusEffect, type Href } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { Glyph, type GlyphName } from "@/components/art";
import { colors, fonts, CONTENT_MAX, useReducedMotion } from "@/theme";

type Tip = { id: string; glyph: GlyphName; title: string; text: string; cta: string; to: Href; bg: string; fg: string; dark?: boolean };

/**
 * Dicas e novidades da plataforma no Início (decisão 132), em cartões que se deslizam para o lado. Sem
 * números do produto (regra 1), sem promessas e sem as palavras proibidas no cliente (regra 4).
 * Passagem automática e sem fim, a pedido da equipa (excepção à D-030, decisão 133): avança a cada
 * AUTO_MS, pára enquanto a pessoa toca no carrossel, fora do ecrã e com «reduzir movimento» ligado.
 * O «sem fim» são três cópias da lista: quando se chega à última cópia, salta-se sem animação para a do meio.
 */
const TIPS: Tip[] = [
  {
    id: "ussd",
    glyph: "ussd",
    title: "Sem Internet? Marque *123#",
    text: "Veja a sua protecção e os pagamentos em qualquer telemóvel.",
    cta: "Experimentar",
    to: "/ussd",
    bg: colors.primary,
    fg: colors.surface,
    dark: true,
  },
  {
    id: "lavra",
    glyph: "lavras",
    title: "Marque bem a sua lavra",
    text: "Com a lavra certa no mapa, medimos a chuva no sítio certo.",
    cta: "Ver as lavras",
    to: "/inicio/lavras",
    bg: colors.successBg,
    fg: colors.successFg,
  },
  {
    id: "chuva",
    glyph: "chuva",
    title: "Nós medimos a chuva por si",
    text: "Por satélite e estações, todos os dias. Ninguém precisa de ir à lavra.",
    cta: "Ver a chuva",
    to: "/apolice/chuva",
    bg: colors.infoBg,
    fg: colors.infoFg,
  },
  {
    id: "avisos",
    glyph: "avisos",
    title: "Ligue os avisos",
    text: "Saiba logo quando houver novidades da chuva ou de um pagamento.",
    cta: "Abrir o Perfil",
    to: "/inicio/perfil",
    bg: colors.warningBg,
    fg: colors.warningFg,
  },
  {
    id: "contactar",
    glyph: "conversa",
    title: "Tem uma dúvida?",
    text: "Escreva-nos pela app. Respondemos por escrito nos seus Avisos.",
    cta: "Contactar",
    to: "/inicio/contactar",
    bg: colors.primaryTint,
    fg: colors.primary,
  },
];

const GAP = 12;
const SIDE = 20;
const PEEK = 28;
const AUTO_MS = 5000;
const N = TIPS.length;
const LOOP = [...TIPS, ...TIPS, ...TIPS];

export function TipsCarousel() {
  const { width } = useWindowDimensions();
  const column = Math.min(width, CONTENT_MAX);
  const cardW = column - SIDE * 2 - PEEK;
  const step = cardW + GAP;
  const reduced = useReducedMotion();
  const ref = useRef<ScrollViewInstance>(null);
  const index = useRef(N);
  const touching = useRef(false);
  const [page, setPage] = useState(0);
  const [active, setActive] = useState(false);

  /** Volta para a cópia do meio sem animação, para nunca se chegar ao fim. */
  const recentre = () => {
    const i = index.current;
    if (i < N || i >= 2 * N) {
      const j = N + (((i % N) + N) % N);
      index.current = j;
      ref.current?.scrollTo({ x: j * step, animated: false });
    }
  };

  // Começa no primeiro cartão da cópia do meio (e de novo se a largura mudar, por exemplo ao rodar o iPad).
  useEffect(() => {
    const t = setTimeout(() => ref.current?.scrollTo({ x: index.current * step, animated: false }), 0);
    return () => clearTimeout(t);
  }, [step]);

  // Só passa sozinho com o Início à vista.
  useFocusEffect(
    useCallback(() => {
      setActive(true);
      return () => setActive(false);
    }, []),
  );

  useEffect(() => {
    if (!active || reduced) return;
    const t = setInterval(() => {
      if (touching.current) return;
      recentre();
      index.current += 1;
      ref.current?.scrollTo({ x: index.current * step, animated: true });
    }, AUTO_MS);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, reduced, step]);

  return (
    <View style={styles.root}>
      <Text style={[styles.section, { paddingHorizontal: SIDE }]} accessibilityRole="header">
        Dicas e novidades
      </Text>
      <ScrollView
        ref={ref}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={step}
        decelerationRate="fast"
        contentContainerStyle={{ paddingHorizontal: SIDE, gap: GAP }}
        onScroll={(e) => {
          const i = Math.round(e.nativeEvent.contentOffset.x / step);
          index.current = i;
          setPage(((i % N) + N) % N);
        }}
        onScrollBeginDrag={() => (touching.current = true)}
        onScrollEndDrag={() => (touching.current = false)}
        onMomentumScrollEnd={recentre}
        scrollEventThrottle={32}
        accessibilityLabel="Dicas e novidades"
      >
        {LOOP.map((t, k) => (
          <Pressable
            key={`${t.id}-${k}`}
            onPress={() => router.navigate(t.to)}
            accessibilityRole="button"
            accessibilityLabel={`${t.title}. ${t.text} ${t.cta}`}
            // Os leitores de ecrã só vêem a cópia do meio.
            accessibilityElementsHidden={k < N || k >= 2 * N}
            importantForAccessibility={k < N || k >= 2 * N ? "no-hide-descendants" : "auto"}
            style={({ pressed }) => [styles.card, { width: cardW, backgroundColor: t.bg }, pressed && { opacity: 0.9 }]}
          >
            <View style={styles.flex}>
              <Text style={[styles.title, { color: t.fg }]}>{t.title}</Text>
              <Text style={[styles.text, { color: t.dark ? colors.textOnDark : t.fg }]}>{t.text}</Text>
              <View style={styles.cta}>
                <Text style={[styles.ctaText, { color: t.dark ? colors.surface : t.fg }]}>{t.cta}</Text>
                <ChevronRight size={16} color={t.dark ? colors.surface : t.fg} strokeWidth={2} />
              </View>
            </View>
            <View style={styles.art}>
              <Glyph name={t.glyph} size={46} />
            </View>
          </Pressable>
        ))}
      </ScrollView>
      <View style={styles.dots} accessibilityLabel={`Dica ${page + 1} de ${N}`}>
        {TIPS.map((t, i) => (
          <View key={t.id} style={[styles.dot, i === page && styles.dotOn]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 12 },
  flex: { flex: 1, gap: 4 },
  section: { fontFamily: fonts.display, fontSize: 18, color: colors.text },
  card: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 16, padding: 16, minHeight: 132 },
  title: { fontFamily: fonts.displayBold, fontSize: 17, lineHeight: 22 },
  text: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20 },
  cta: { flexDirection: "row", alignItems: "center", gap: 2, marginTop: 6 },
  ctaText: { fontFamily: fonts.bodySemibold, fontSize: 14 },
  art: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center" },
  dots: { flexDirection: "row", justifyContent: "center", gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.border },
  dotOn: { width: 18, backgroundColor: colors.primary },
});
