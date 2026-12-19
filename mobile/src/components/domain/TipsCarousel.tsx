import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View, type ImageSourcePropType, type ScrollViewInstance } from "react-native";
import { router, useFocusEffect, type Href } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import type { Announcement } from "@shared/types";
import { useAnnouncements } from "@/api";
import { SITE_URL } from "@/api/config";
import { Glyph, type GlyphName } from "@/components/art";
import { colors, fonts, CONTENT_MAX, useReducedMotion } from "@/theme";

/**
 * Cartão de dica. Com `to` é um atalho (botão com seta); sem `to` é só para ler (sem seta, sem toque),
 * para o carrossel não repetir os atalhos de «O que quer fazer?» (decisão 137).
 */
type Tip = {
  id: string;
  glyph?: GlyphName;
  /** Fotografia em vez do ícone (só nas novidades do Gestor). */
  photo?: ImageSourcePropType;
  /** Etiqueta curta por cima do título: o tipo de cartão. */
  kind: string;
  title: string;
  text: string;
  bg: string;
  fg: string;
  dark?: boolean;
  /** Atalho dentro da app (`to`) ou ligação para fora (`url`, abre no navegador). */
  link?: { cta: string; to: Href } | { cta: string; url: string };
};

/** As duas fotografias que a equipa já usa na landing (cópias pequenas em assets/novidades). */
const PHOTOS: Record<string, ImageSourcePropType> = {
  campo: require("../../../assets/novidades/campo.jpg"),
  agricultora: require("../../../assets/novidades/agricultora.jpg"),
};

/** Novidade escrita pelo Gestor (G11, decisão 138) → cartão do carrossel, em azul, à frente das dicas. */
function fromAnnouncement(a: Announcement): Tip {
  const key = a.imageKey ?? undefined;
  const link = a.link
    ? { cta: a.link.label, url: a.link.url.startsWith("/") ? `${SITE_URL}${a.link.url}` : a.link.url }
    : undefined;
  return {
    id: `novidade-${a.id}`,
    photo: key ? PHOTOS[key] : undefined,
    glyph: key && !PHOTOS[key] ? (key as GlyphName) : undefined,
    kind: a.tag,
    title: a.title,
    text: a.body,
    bg: colors.primary,
    fg: colors.surface,
    dark: true,
    link,
  };
}

/**
 * Dicas e novidades da plataforma no Início (decisões 132 e 137), em cartões que se deslizam para o lado. Sem
 * números do produto (regra 1), sem promessas e sem as palavras proibidas no cliente (regra 4). Sem notícias
 * nem novidades da NOSSA ou de outras empresas escritas aqui: essas só com fonte real, vindas do backend.
 * Passagem automática e sem fim, a pedido da equipa (excepção à D-030, decisão 133): avança a cada
 * AUTO_MS, pára enquanto a pessoa toca no carrossel, fora do ecrã e com «reduzir movimento» ligado.
 * O «sem fim» são três cópias da lista: quando se chega à última cópia, salta-se sem animação para a do meio.
 */
const TIPS: Tip[] = [
  {
    id: "codigo",
    glyph: "conversa",
    kind: "Proteja-se",
    title: "O seu código é só seu",
    text: "Nunca lhe pedimos o código que recebe por SMS. Não o diga a ninguém, nem a quem diga ser da NOSSA.",
    bg: colors.errorBg,
    fg: colors.errorFg,
  },
  {
    id: "chuva",
    glyph: "chuva",
    kind: "Sabia que",
    title: "Ninguém precisa de ir à lavra",
    text: "Medimos a chuva por satélite e por estações, todos os dias. Se tiver de receber, pagamos sem pedir nada.",
    bg: colors.infoBg,
    fg: colors.infoFg,
  },
  {
    id: "numero",
    glyph: "pagamentos",
    kind: "Proteja-se",
    title: "Mantenha o seu número",
    text: "É por ele que recebe os avisos e o dinheiro. Se mudar de número, fale connosco antes.",
    bg: colors.successBg,
    fg: colors.successFg,
  },
  {
    id: "ussd",
    glyph: "ussd",
    kind: "Dica",
    title: "Sem Internet? Marque *123#",
    text: "Veja a sua protecção e os pagamentos em qualquer telemóvel.",
    bg: colors.primary,
    fg: colors.surface,
    dark: true,
    link: { cta: "Experimentar", to: "/ussd" },
  },
  {
    id: "avisos",
    glyph: "avisos",
    kind: "Dica",
    title: "Ligue os avisos",
    text: "Saiba logo quando houver novidades da chuva ou de um pagamento.",
    bg: colors.warningBg,
    fg: colors.warningFg,
    link: { cta: "Abrir o Perfil", to: "/inicio/perfil" },
  },
  {
    id: "contactar",
    glyph: "conversa",
    kind: "Dica",
    title: "Tem uma dúvida?",
    text: "Escreva-nos pela app. Respondemos por escrito nos seus Avisos.",
    bg: colors.primaryTint,
    fg: colors.primary,
    link: { cta: "Contactar", to: "/inicio/contactar" },
  },
];

const GAP = 12;
const SIDE = 20;
const PEEK = 28;
const AUTO_MS = 5000;
export function TipsCarousel() {
  const news = useAnnouncements();
  const items = useMemo(() => [...(news.data ?? []).map(fromAnnouncement), ...TIPS], [news.data]);
  const N = items.length;
  const LOOP = useMemo(() => [...items, ...items, ...items], [items]);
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

  // Começa no primeiro cartão da cópia do meio (e de novo se a largura mudar, por exemplo ao rodar o iPad,
  // ou quando chegam as novidades e a lista cresce).
  useEffect(() => {
    index.current = N;
    const t = setTimeout(() => {
      setPage(0);
      ref.current?.scrollTo({ x: N * step, animated: false });
    }, 0);
    return () => clearTimeout(t);
  }, [step, N]);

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
  }, [active, reduced, step, N]);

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
        {LOOP.map((t, k) => {
          // Os leitores de ecrã só vêem a cópia do meio.
          const hidden = k < N || k >= 2 * N;
          const body = (
            <>
              <View style={styles.flex}>
                <Text style={[styles.kind, { color: t.dark ? colors.textOnDark : t.fg }]}>{t.kind}</Text>
                <Text style={[styles.title, { color: t.fg }]}>{t.title}</Text>
                <Text style={[styles.text, { color: t.dark ? colors.textOnDark : t.fg }]}>{t.text}</Text>
                {t.link ? (
                  <View style={styles.cta}>
                    <Text style={[styles.ctaText, { color: t.dark ? colors.surface : t.fg }]}>{t.link.cta}</Text>
                    <ChevronRight size={16} color={t.dark ? colors.surface : t.fg} strokeWidth={2} />
                  </View>
                ) : null}
              </View>
              {t.photo ? (
                <Image source={t.photo} style={styles.photo} accessibilityLabel={t.title} accessibilityIgnoresInvertColors />
              ) : t.glyph ? (
                <View style={styles.art}>
                  <Glyph name={t.glyph} size={46} />
                </View>
              ) : null}
            </>
          );
          const a11y = {
            accessibilityElementsHidden: hidden,
            importantForAccessibility: hidden ? ("no-hide-descendants" as const) : ("auto" as const),
          };
          const link = t.link;
          return link ? (
            <Pressable
              key={`${t.id}-${k}`}
              onPress={() => ("to" in link ? router.navigate(link.to) : void Linking.openURL(link.url))}
              accessibilityHint={"url" in link ? "Abre no navegador" : undefined}
              accessibilityRole="button"
              accessibilityLabel={`${t.title}. ${t.text} ${link.cta}`}
              {...a11y}
              style={({ pressed }) => [styles.card, { width: cardW, backgroundColor: t.bg }, pressed && { opacity: 0.9 }]}
            >
              {body}
            </Pressable>
          ) : (
            <View
              key={`${t.id}-${k}`}
              accessible
              accessibilityLabel={`${t.kind}. ${t.title}. ${t.text}`}
              {...a11y}
              style={[styles.card, { width: cardW, backgroundColor: t.bg }]}
            >
              {body}
            </View>
          );
        })}
      </ScrollView>
      <View style={styles.dots} accessibilityLabel={`Dica ${page + 1} de ${N}`}>
        {items.map((t, i) => (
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
  kind: { fontFamily: fonts.bodySemibold, fontSize: 12, lineHeight: 16, letterSpacing: 0.6, textTransform: "uppercase" },
  title: { fontFamily: fonts.displayBold, fontSize: 17, lineHeight: 22 },
  text: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20 },
  cta: { flexDirection: "row", alignItems: "center", gap: 2, marginTop: 6 },
  ctaText: { fontFamily: fonts.bodySemibold, fontSize: 14 },
  art: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center" },
  photo: { width: 88, height: 100, borderRadius: 12, backgroundColor: colors.surface },
  dots: { flexDirection: "row", justifyContent: "center", gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.border },
  dotOn: { width: 18, backgroundColor: colors.primary },
});
