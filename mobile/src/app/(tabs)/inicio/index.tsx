import { StatusBar } from "expo-status-bar";
import { cropName } from "@shared/lib/copy/direction";
import { useEffect, useState } from "react";
import {
  Animated,
  Easing,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router, useIsFocused } from "expo-router";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import {
  ArrowRight,
  Broadcast,
  Clock,
  CurrencyCircle,
  Lifebuoy,
  MapPinArea,
  Plant,
  ShieldCheck,
} from "@/components/icons";
import type { LucideIcon } from "@/components/icons";
import { usePolicies, useRainIndex, useRainOutlook, useSession } from "@/api";
import { RainOutlookCard } from "@/components/domain/RainOutlookCard";
import {
  ApiErrorAlert,
  BiText,
  Button,
  ListenButton,
  SeeMore,
  SeeMoreRow,
  Skeleton,
} from "@/components/ui";
import { TipsCarousel } from "@/components/domain/TipsCarousel";
import { RainGauge } from "@/components/domain/RainGauge";
import { LanguagePicker } from "@/components/brand/LanguagePicker";
import { formatDayMonth, formatDayMonthLong, formatSavedAt } from "@/lib/dates";
import { useT, type MsgKey } from "@/i18n";
import {
  colors,
  fonts,
  radius,
  contentColumn,
  useReducedMotion,
} from "@/theme";
import { useTopInset } from "@/components/shell/insets";

/**
 * Início (decisões 114, 141 e 145). Fotografia da lavra a toda a largura com o estado em palavra + ícone e uma
 * frase; por baixo, uma folha de areia que sobe sobre a fotografia, com o número-herói da chuva e o pluviómetro.
 * A chuva é um indicador, nunca uma decisão (regra 3 e RN-89): não diz «vai receber». Valores sempre da API.
 */
export default function Inicio() {
  const focused = useIsFocused();
  const session = useSession();
  const policies = usePolicies();
  const { t } = useT();
  const top = useTopInset();
  const reduce = useReducedMotion();
  const open =
    policies.data?.filter(
      (x) => x.status !== "ENCERRADA" && x.status !== "CANCELADA",
    ) ?? [];
  const active = open.find((p) => p.status === "ACTIVA");
  const pending = open.find((p) => p.status === "PENDENTE_PAGAMENTO");
  const rain = useRainIndex(active?.id);
  const outlook = useRainOutlook(active?.id);
  const first = session?.farmer.name.split(" ")[0];
  const initials = session?.farmer.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  const enter = useState(() => new Animated.Value(reduce ? 1 : 0))[0];
  useEffect(() => {
    if (reduce) return;
    Animated.timing(enter, {
      toValue: 1,
      duration: 300,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [enter, reduce]);
  const rise = (i: number) => ({
    opacity: enter,
    transform: [
      {
        translateY: enter.interpolate({
          inputRange: [0, 1],
          outputRange: [8 + i * 4, 0],
        }),
      },
    ],
  });

  const farm = (active ?? pending)?.farm;
  const meta = farm
    ? `${farm.municipio} · ${String(farm.areaHa).replace(".", ",")} ha · ${cropName(farm.crop)}`
    : null;

  const actions: { icon: LucideIcon; label: MsgKey; onPress: () => void }[] = [
    {
      icon: Plant,
      label: "home.act.simulate",
      onPress: () => router.push("/inicio/simular"),
    },
    {
      icon: MapPinArea,
      label: "home.act.farms",
      onPress: () => router.push("/inicio/lavras"),
    },
    {
      icon: CurrencyCircle,
      label: "home.act.payments",
      onPress: () => router.navigate("/avisos/pagamentos"),
    },
    {
      icon: Lifebuoy,
      label: "home.act.help",
      onPress: () => router.push("/inicio/contactar"),
    },
  ];

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={{ paddingBottom: 24 }}
    >
      {focused ? <StatusBar style="light" /> : null}

      {/* Fotografia da lavra, com véu azul só por baixo do texto; sem sombra no topo (decisão 162) */}
      <View style={styles.photoWrap}>
        <Image
          source={require("../../../../assets/fotos/milho.jpg")}
          style={styles.fill}
          resizeMode="cover"
          accessibilityLabel="Milharal verde sob céu limpo"
        />
        <Svg
          style={styles.veil}
          width="100%"
          height="100%"
          preserveAspectRatio="none"
          viewBox="0 0 100 100"
          pointerEvents="none"
        >
          <Defs>
            <LinearGradient id="veu" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={colors.primaryDeep} stopOpacity={0} />
              <Stop
                offset="1"
                stopColor={colors.primaryDeep}
                stopOpacity={0.9}
              />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100" height="100" fill="url(#veu)" />
        </Svg>

        <View style={[styles.topRow, { paddingTop: top + 10 }]}>
          <LanguagePicker tone="onPhoto" />
          <View style={styles.flex} />
          <Pressable
            onPress={() => router.push("/inicio/perfil")}
            accessibilityRole="button"
            accessibilityLabel="Abrir o perfil e as definições"
            style={({ pressed }) => [
              styles.avatar,
              pressed && { opacity: 0.85 },
            ]}
          >
            <Text style={styles.avatarText}>{initials ?? "?"}</Text>
          </Pressable>
        </View>

        <View style={[styles.heroText, contentColumn]}>
          <Text style={styles.hello}>
            {first ? t("home.hello", { name: first }) : t("home.helloAnon")}
          </Text>
          {policies.isLoading || policies.error ? null : active ? (
            <>
              <StatusTag icon={ShieldCheck} k="home.protected" tone="gold" />
              <Text style={styles.heroTitle}>
                {t("home.protectedTitle", { place: active.farm.municipio })}
              </Text>
            </>
          ) : pending ? (
            <>
              <StatusTag icon={Clock} k="coop.status.pending" tone="earth" />
              <Text style={styles.heroTitle}>{t("home.pendingTitle")}</Text>
            </>
          ) : (
            <Text style={styles.heroTitle}>{t("home.emptyTitle")}</Text>
          )}
          {meta ? <Text style={styles.meta}>{meta}</Text> : null}
        </View>
      </View>

      {/* Folha de areia que sobe sobre a fotografia */}
      <View style={styles.sheet}>
        <Animated.View style={[contentColumn, styles.sheetInner, rise(0)]}>
          {policies.isLoading ? (
            <Skeleton height={240} rounded={24} />
          ) : policies.error && !policies.data ? (
            // Sem apólices por erro (sem rede, servidor em baixo): não se mostra o convite para aderir como se não houvesse apólice.
            <View style={styles.block}>
              <ApiErrorAlert error={policies.error} />
              <Button
                label="Tentar de novo"
                variant="secondary"
                onPress={() => void policies.refetch()}
                loading={policies.isFetching}
              />
            </View>
          ) : active ? (
            rain.error && !rain.data ? (
              <View style={styles.block}>
                <ApiErrorAlert error={rain.error} />
                <Button
                  label="Tentar de novo"
                  variant="secondary"
                  onPress={() => void rain.refetch()}
                  loading={rain.isFetching}
                />
              </View>
            ) : (
              <>
                <RainBlock
                  policyId={active.id}
                  windowStart={active.windowStart}
                  windowEnd={active.windowEnd}
                  rain={rain.data}
                  loading={rain.isLoading}
                />
                {outlook.data ? <RainOutlookCard o={outlook.data} /> : null}
              </>
            )
          ) : pending ? (
            <View style={styles.block}>
              <Text style={styles.body}>
                {t("home.pendingText", { place: pending.farm.municipio })}
              </Text>
              <Pressable
                onPress={() =>
                  router.navigate({
                    pathname: "/apolice",
                    params: { policyId: pending.id },
                  })
                }
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.cta,
                  pressed && styles.ctaPressed,
                ]}
              >
                <Text style={styles.ctaText}>{t("home.pendingCta")}</Text>
                <ArrowRight size={20} color={colors.primary} weight="bold" />
              </Pressable>
            </View>
          ) : (
            <View style={styles.block}>
              <Text style={styles.body}>{t("home.emptyText")}</Text>
              <Pressable
                onPress={() => router.push("/inicio/simular")}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.cta,
                  pressed && styles.ctaPressed,
                ]}
              >
                <Text style={styles.ctaText}>{t("common.start")}</Text>
                <ArrowRight size={20} color={colors.primary} weight="bold" />
              </Pressable>
            </View>
          )}
        </Animated.View>

        {/* Acções: discos com a palavra por baixo, nunca ícone sozinho */}
        <Animated.View style={[contentColumn, styles.actionsWrap, rise(1)]}>
          <BiText k="home.actions" style={styles.label} />
          <View style={styles.actions}>
            {actions.map((a) => (
              <Pressable
                key={a.label}
                onPress={a.onPress}
                accessibilityRole="button"
                accessibilityLabel={t(a.label)}
                style={({ pressed }) => [
                  styles.action,
                  pressed && { transform: [{ scale: 0.97 }] },
                ]}
              >
                <View style={styles.actionDisc}>
                  <a.icon
                    size={28}
                    color={colors.sand}
                    duotoneColor={colors.accent}
                    duotoneOpacity={0.9}
                  />
                </View>
                <BiText
                  k={a.label}
                  style={styles.actionLabel}
                  align="center"
                  numberOfLines={2}
                />
              </Pressable>
            ))}
          </View>
        </Animated.View>

        <Animated.View style={[{ marginTop: 20 }, rise(2)]}>
          <TipsCarousel />
        </Animated.View>
      </View>
    </ScrollView>
  );
}

/** Estado sempre com ícone + palavra (nunca só cor). */
function StatusTag({
  icon: Icon,
  k,
  tone,
}: {
  icon: LucideIcon;
  k: MsgKey;
  tone: "gold" | "earth";
}) {
  const { bi } = useT();
  const { main, pt } = bi(k);
  const bg = tone === "gold" ? colors.accent : colors.earth;
  const fg = tone === "gold" ? colors.primaryDeep : colors.sand;
  return (
    <View style={[styles.tag, { backgroundColor: bg }]}>
      <Icon size={16} color={fg} weight="fill" />
      <Text style={[styles.tagText, { color: fg }]}>{main.toUpperCase()}</Text>
      {pt ? <Text style={[styles.tagSub, { color: fg }]}>{pt}</Text> : null}
    </View>
  );
}

/**
 * Bloco da chuva em duas camadas (decisão 183): à vista o número-herói, o pluviómetro e uma frase; em «Ver mais
 * detalhes» a legenda do pluviómetro (normal e limite), a época com os dias que faltam e de onde vêm os dados.
 */
function RainBlock({
  rain,
  loading,
  windowStart,
  windowEnd,
}: {
  policyId: string;
  windowStart: string;
  windowEnd: string;
  rain: ReturnType<typeof useRainIndex>["data"];
  loading: boolean;
}) {
  const { t } = useT();
  if (loading || !rain) return <Skeleton height={240} rounded={24} />;
  if (rain.phase === "ANTES_DA_EPOCA") {
    return (
      <View style={styles.block}>
        <Text style={styles.label}>
          {t("home.rainSince", { date: formatDayMonth(windowStart) })}
        </Text>
        <Text style={styles.body}>
          {t("home.beforeSeason", { date: formatDayMonthLong(windowStart) })}
        </Text>
      </View>
    );
  }
  const mm = Math.round(rain.accumulatedMm);
  const limit = Math.round(rain.triggerMm);
  const updated = formatSavedAt(rain.updatedAt);
  return (
    <View style={styles.block}>
      <View
        style={styles.rainRow}
        accessible
        accessibilityRole="image"
        accessibilityLabel={`${t("home.rainSince", { date: formatDayMonthLong(windowStart) })}: ${mm} milímetros. ${t("home.limitLegend", { mm: limit })}.`}
      >
        <View style={styles.flex}>
          <Text style={styles.label}>
            {t("home.rainSince", { date: formatDayMonth(windowStart) })}
          </Text>
          <View style={styles.heroNumRow}>
            <Text style={styles.heroNum} maxFontSizeMultiplier={1.4}>
              {mm}
            </Text>
            <Text style={styles.heroUnit} maxFontSizeMultiplier={1.4}>
              mm
            </Text>
          </View>
        </View>
        <RainGauge
          mm={rain.accumulatedMm}
          normalMm={rain.normalToDateMm}
          triggerMm={rain.triggerMm}
          exitMm={rain.exitMm}
          dimmed={!!rain.pendingConfirmation}
        />
      </View>

      <Text style={styles.body}>
        {rain.pendingConfirmation
          ? t("home.dataPending")
          : t("home.rainSentence", { mm, limit })}
      </Text>
      <ListenButton
        text={`${t("home.rainSince", { date: formatDayMonthLong(windowStart) })}: ${mm} milímetros. ${
          rain.pendingConfirmation
            ? t("home.dataPending")
            : t("home.rainSentence", { mm, limit }).replace(
                / mm/g,
                " milímetros",
              )
        }`}
      />

      <SeeMore>
        <View style={styles.legend}>
          <View style={styles.legendRow}>
            <View style={styles.swatchStripes}>
              <View style={styles.stripe} />
              <View style={[styles.stripe, { left: 6 }]} />
            </View>
            <Text style={styles.small}>
              {t("home.normalLegend", { mm: Math.round(rain.normalToDateMm) })}
            </Text>
          </View>
          <View style={styles.legendRow}>
            <View style={styles.swatchLimit} />
            <Text
              style={[
                styles.small,
                { color: colors.error, fontFamily: fonts.bodyBold },
              ]}
            >
              {t("home.limitLegend", { mm: limit })}
            </Text>
          </View>
        </View>
        <SeeMoreRow
          k="Época"
          v={`${formatDayMonthLong(windowStart)} a ${formatDayMonthLong(windowEnd)}`}
        />
        <Season start={windowStart} end={windowEnd} today={rain.updatedAt} />
        <View style={styles.sourceRow}>
          <Broadcast size={16} color={colors.text2} />
          <Text style={styles.caption}>
            {t("home.updated", {
              source: rain.source,
              day: updated.day,
              time: updated.time,
            })}
          </Text>
        </View>
        <Text style={styles.caption}>
          A chuva é medida sozinha todos os dias: não precisa de fazer nada.
        </Text>
      </SeeMore>
    </View>
  );
}

/**
 * Época em segmentos de um mês, cheios até à última medição (referência 4: barra segmentada). «Hoje» é a data
 * da medição dada pela API, não o relógio do telemóvel, para não contradizer os números mostrados.
 */
function Season({
  start,
  end,
  today,
}: {
  start: string;
  end: string;
  today: string;
}) {
  const { t } = useT();
  const s = new Date(start).getTime();
  const e = new Date(end).getTime();
  const now = new Date(today).getTime();
  const months: { from: number; to: number }[] = [];
  const d = new Date(s);
  while (d.getTime() < e && months.length < 12) {
    const from = d.getTime();
    const next = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1);
    months.push({ from, to: Math.min(next, e) });
    d.setTime(next);
  }
  const left = Math.max(0, Math.ceil((e - now) / 86_400_000));
  return (
    <View style={styles.season}>
      <View style={styles.segments}>
        {months.map((m) => {
          const p = Math.max(0, Math.min(1, (now - m.from) / (m.to - m.from)));
          return (
            <View key={m.from} style={styles.segment}>
              <View style={[styles.segmentFill, { width: `${p * 100}%` }]} />
            </View>
          );
        })}
      </View>
      {now >= s && now <= e ? (
        <Text style={styles.small}>{t("home.daysLeft", { n: left })}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  fill: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
  },
  photoWrap: {
    height: 340,
    backgroundColor: colors.primaryDeep,
    justifyContent: "space-between",
  },
  veil: { position: "absolute", left: 0, right: 0, bottom: 0, top: "35%" },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 20,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    color: colors.primaryDeep,
  },
  heroText: {
    paddingHorizontal: 20,
    paddingBottom: 52,
    gap: 10,
    alignItems: "flex-start",
  },
  hello: { fontFamily: fonts.body, fontSize: 17, color: colors.sand },
  tag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    height: 32,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
  },
  tagText: { fontFamily: fonts.bodyBold, fontSize: 13, letterSpacing: 1 },
  tagSub: { fontFamily: fonts.body, fontSize: 12, opacity: 0.8 },
  heroTitle: {
    fontFamily: fonts.displayBold,
    fontSize: 25,
    lineHeight: 30,
    letterSpacing: -0.4,
    color: colors.sand,
  },
  meta: {
    fontFamily: fonts.bodyItalic,
    fontSize: 15,
    color: "rgba(255,255,255,0.8)",
  },

  sheet: {
    marginTop: -28,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    backgroundColor: colors.bg,
    paddingTop: 24,
  },
  sheetInner: { paddingHorizontal: 20 },
  block: { gap: 16 },
  label: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    lineHeight: 16,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: colors.text2,
  },
  body: {
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    color: colors.text,
  },
  small: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 20,
    color: colors.text2,
  },
  caption: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 18,
    color: colors.text2,
    flex: 1,
  },

  rainRow: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  heroNumRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 4,
    marginTop: 6,
  },
  heroNum: {
    fontFamily: fonts.displayBold,
    fontSize: 52,
    lineHeight: 58,
    letterSpacing: -1.2,
    color: colors.chartRain,
    fontVariant: ["tabular-nums"],
  },
  heroUnit: {
    fontFamily: fonts.bodySemibold,
    fontSize: 22,
    color: colors.chartRain,
  },
  legend: { gap: 8, marginTop: 10 },
  legendRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  swatchStripes: {
    width: 14,
    height: 14,
    borderRadius: 3,
    backgroundColor: "rgba(20,48,87,0.1)",
    overflow: "hidden",
  },
  stripe: {
    position: "absolute",
    left: 1,
    top: -4,
    width: 2.5,
    height: 22,
    backgroundColor: "rgba(20,48,87,0.35)",
    transform: [{ rotate: "45deg" }],
  },
  swatchLimit: {
    width: 14,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.earth,
  },

  season: { gap: 8 },
  segments: { flexDirection: "row", gap: 4 },
  segment: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(20,48,87,0.12)",
    overflow: "hidden",
  },
  segmentFill: { height: 8, borderRadius: 4, backgroundColor: colors.primary },
  sourceRow: { flexDirection: "row", alignItems: "center", gap: 8 },

  cta: {
    flexDirection: "row",
    alignSelf: "stretch",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    height: 56,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
  },
  ctaPressed: { transform: [{ scale: 0.97 }] },
  ctaText: {
    fontFamily: fonts.bodyBold,
    fontSize: 17,
    letterSpacing: 0.2,
    color: colors.primaryDeep,
  },

  actionsWrap: { paddingHorizontal: 20, marginTop: 32, gap: 14 },
  actions: { flexDirection: "row", justifyContent: "space-between" },
  action: { width: "23%", alignItems: "center", gap: 8 },
  actionDisc: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primaryDeep,
    alignItems: "center",
    justifyContent: "center",
  },
  actionLabel: {
    fontFamily: fonts.bodySemibold,
    fontSize: 13,
    lineHeight: 16,
    color: colors.text,
    textAlign: "center",
  },
});
