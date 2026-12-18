import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View, type ImageSourcePropType, type ScrollViewInstance } from "react-native";
import { router, useFocusEffect, type Href } from "expo-router";
import { ArrowRight, BellRing, Lock, Megaphone, MessageSquareText, Phone, Smartphone, CloudRain, type LucideIcon } from "@/components/icons";
import type { Announcement } from "@shared/types";
import { useAnnouncements } from "@/api";
import { SITE_URL } from "@/api/config";
import { BiText } from "@/components/ui/BiText";
import { colors, fonts, CONTENT_MAX, useReducedMotion } from "@/theme";

/**
 * Cartão de dica. Com `to` é um atalho (botão com seta); sem `to` é só para ler (sem seta, sem toque),
 * para o carrossel não repetir os atalhos de «O que quer fazer?» (decisão 137).
 */
type Tip = {
  id: string;
  /** Ícone no disco ouro, em cima à direita. */
  icon: LucideIcon;
  /** Fotografia de fundo (decisão 146): cada cartão é uma fotografia com véu verde e o texto por cima. */
  photo: ImageSourcePropType;
  /** Etiqueta curta por cima do título: o tipo de cartão. */
  kind: string;
  /** «Proteja-se» leva a etiqueta a terra, para se distinguir das dicas sem mudar a cor do cartão. */
  warn?: boolean;
  title: string;
  text: string;
  /** Atalho dentro da app (`to`) ou ligação para fora (`url`, abre no navegador). */
  link?: { cta: string; to: Href } | { cta: string; url: string };
};

/** Fotografias da app (assets/fotos, créditos em CREDITOS.md). As chaves das novidades do Gestor apontam para elas. */
const F = {
  lavoura: require("../../../assets/fotos/lavoura.jpg"),
  massango: require("../../../assets/fotos/massango.jpg"),
  chuva: require("../../../assets/fotos/chuva.jpg"),
  seca: require("../../../assets/fotos/seca.jpg"),
  gado: require("../../../assets/fotos/gado.jpg"),
  graos: require("../../../assets/fotos/graos.jpg"),
  bois: require("../../../assets/fotos/bois.jpg"),
  telefoneCampo: require("../../../assets/fotos/telefone-campo.jpg"),
  telefoneMulher: require("../../../assets/fotos/telefone-mulher.jpg"),
  telefoneConversa: require("../../../assets/fotos/telefone-conversa.jpg"),
} satisfies Record<string, ImageSourcePropType>;
const PHOTOS: Record<string, ImageSourcePropType> = { campo: F.lavoura, agricultora: F.massango, ...F };

/** Novidade escrita pelo Gestor (G11, decisão 138) → cartão do carrossel, em azul, à frente das dicas. */
function fromAnnouncement(a: Announcement): Tip {
  const key = a.imageKey ?? undefined;
  const link = a.link
    ? { cta: a.link.label, url: a.link.url.startsWith("/") ? `${SITE_URL}${a.link.url}` : a.link.url }
    : undefined;
  return {
    id: `novidade-${a.id}`,
    photo: (key && PHOTOS[key]) || F.graos,
    icon: Megaphone,
    kind: a.tag,
    title: a.title,
    text: a.body,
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
    icon: Lock,
    photo: F.telefoneCampo,
    kind: "Proteja-se",
    warn: true,
    title: "O seu código é só seu",
    text: "Nunca lhe pedimos o código que recebe por SMS. Não o diga a ninguém, nem a quem diga ser da NOSSA.",
  },
  {
    id: "chuva",
    icon: CloudRain,
    photo: F.chuva,
    kind: "Sabia que",
    title: "Ninguém precisa de ir à lavra",
    text: "Medimos a chuva por satélite e por estações, todos os dias. Se tiver de receber, pagamos sem pedir nada.",
  },
  {
    id: "numero",
    icon: Smartphone,
    photo: F.telefoneMulher,
    kind: "Proteja-se",
    warn: true,
    title: "Mantenha o seu número",
    text: "É por ele que recebe os avisos e o dinheiro. Se mudar de número, fale connosco antes.",
  },
  {
    id: "ussd",
    icon: Phone,
    photo: F.lavoura,
    kind: "Dica",
    title: "Sem Internet? Marque *123#",
    text: "Veja a sua protecção e os pagamentos em qualquer telemóvel.",
    link: { cta: "Experimentar", to: "/ussd" },
  },
  {
    id: "avisos",
    icon: BellRing,
    photo: F.gado,
    kind: "Dica",
    title: "Ligue os avisos",
    text: "Saiba logo quando houver novidades da chuva ou de um pagamento.",
    link: { cta: "Abrir o Perfil", to: "/inicio/perfil" },
  },
  {
    id: "contactar",
    icon: MessageSquareText,
    photo: F.telefoneConversa,
    kind: "Dica",
    title: "Tem uma dúvida?",
    text: "Escreva-nos pela app. Respondemos por escrito nos seus Avisos.",
    link: { cta: "Contactar", to: "/inicio/contactar" },
  },
];

const GAP = 12;
const SIDE = 20;
const PEEK = 28;
const AUTO_MS = 6000;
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
      <BiText k="home.tips" style={styles.section} wrap={{ paddingHorizontal: SIDE }} />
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
              <View style={styles.photoBox}>
                <Image source={t.photo} style={styles.photo} resizeMode="cover" accessibilityIgnoresInvertColors />
                <View style={[styles.kindPill, t.warn && styles.kindWarn]}>
                  <Text style={[styles.kind, t.warn && { color: colors.sand }]}>{t.kind}</Text>
                </View>
              </View>
              <View style={styles.iconDisc}>
                <t.icon size={22} color={colors.primary} weight="fill" />
              </View>
              <View style={styles.textBox}>
                <Text style={styles.title} numberOfLines={2}>
                  {t.title}
                </Text>
                <Text style={styles.text} numberOfLines={3}>
                  {t.text}
                </Text>
                {t.link ? (
                  <View style={styles.cta}>
                    <Text style={styles.ctaText}>{t.link.cta}</Text>
                    <ArrowRight size={18} color={colors.primary} weight="bold" />
                  </View>
                ) : null}
              </View>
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
              style={({ pressed }) => [styles.card, { width: cardW }, pressed && { transform: [{ scale: 0.98 }] }]}
            >
              {body}
            </Pressable>
          ) : (
            <View
              key={`${t.id}-${k}`}
              accessible
              accessibilityLabel={`${t.kind}. ${t.title}. ${t.text}`}
              {...a11y}
              style={[styles.card, { width: cardW }]}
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

const PHOTO_H = 132;

const styles = StyleSheet.create({
  root: { gap: 12 },
  section: { fontFamily: fonts.display, fontSize: 20, lineHeight: 26, color: colors.text },
  card: { height: 296, borderRadius: 24, overflow: "hidden", backgroundColor: colors.surface },
  photoBox: { height: PHOTO_H, backgroundColor: colors.primaryTint },
  photo: { width: "100%", height: "100%" },
  kindPill: { position: "absolute", top: 12, left: 12, height: 28, paddingHorizontal: 12, borderRadius: 999, backgroundColor: colors.sand, justifyContent: "center" },
  kindWarn: { backgroundColor: colors.earth },
  kind: { fontFamily: fonts.bodyBold, fontSize: 12, lineHeight: 16, letterSpacing: 0.8, textTransform: "uppercase", color: colors.primary },
  iconDisc: {
    position: "absolute",
    top: PHOTO_H - 24,
    right: 16,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.accent,
    borderWidth: 4,
    borderColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  textBox: { flex: 1, gap: 4, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 14 },
  title: { fontFamily: fonts.displayBold, fontSize: 18, lineHeight: 23, color: colors.text, paddingRight: 44 },
  text: { fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.text2 },
  cta: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: "auto" },
  ctaText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.primary },
  dots: { flexDirection: "row", justifyContent: "center", gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "rgba(30,77,43,0.2)" },
  dotOn: { width: 18, backgroundColor: colors.primary },
});
