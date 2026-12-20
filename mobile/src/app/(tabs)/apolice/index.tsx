import { useEffect, useState } from "react";
import {
  Animated,
  Easing,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { router, useIsFocused, useLocalSearchParams } from "expo-router";
import {
  ArrowRight,
  CloudRain,
  ShieldCheck,
  ShieldOff,
} from "@/components/icons";
import type { ClientPolicy } from "@shared/types";
import { usePolicies, usePolicyExplanation, useRainIndex } from "@/api";
import { PendingPremiumCard } from "@/components/domain/PendingPremiumCard";
import { PlainExplanation } from "@/components/domain/PlainExplanation";
import { PolicyPdfButton } from "@/components/domain/PolicyPdfButton";
import { Timeline } from "@/components/domain/Timeline";
import {
  ApiErrorAlert,
  EmptyState,
  ListenButton,
  Reveal,
  SeeMore,
  SeeMoreRow,
  Skeleton,
  StatusBadge,
} from "@/components/ui";
import { useTopInset } from "@/components/shell/insets";
import {
  formatDateWat,
  formatDayMonthLong,
  formatDayMonthShort,
  seasonLabel,
} from "@/lib/dates";
import { formatDecimal, formatKzApp } from "@/lib/money";
import { paySide, productHeading } from "@shared/lib/copy/direction";
import {
  colors,
  fonts,
  radius,
  contentColumn,
  useReducedMotion,
} from "@/theme";

/**
 * C5 · A minha apólice + PDF (decisões 141, 144 e 145). Cabeçalho verde e, por cima dele, um bilhete de areia:
 * em cima o número e o estado, depois do corte o capital seguro e quem pagou o prémio. Por baixo, a explicação
 * da API em duas camadas, a chuva até hoje (ligação à Chuva) e «Onde estamos» numa frase. A divisão do prémio, a
 * linha do tempo inteira e os dados raros ficam em «Ver mais detalhes» (decisão 183).
 */
export default function Apolice() {
  const policies = usePolicies();
  const focused = useIsFocused();
  const top = useTopInset();
  // Com mais de uma apólice (decisão 97), o Início abre a escolhida e os botões em cima trocam entre elas.
  const { policyId } = useLocalSearchParams<{ policyId?: string }>();
  const list = policies.data ?? [];
  const p = list.find((x) => x.id === policyId) ?? list[0];
  const explanation = usePolicyExplanation(p?.id).data;

  return (
    <View style={styles.root}>
      {focused ? <StatusBar style="light" /> : null}
      <ScrollView
        contentContainerStyle={{ paddingBottom: 32 }}
        refreshControl={
          <RefreshControl
            refreshing={policies.isRefetching}
            onRefresh={() => void policies.refetch()}
            tintColor={colors.sand}
          />
        }
      >
        <View style={[styles.header, { paddingTop: top + 12 }]}>
          <View style={[styles.headerRow, contentColumn]}>
            <View style={styles.flex}>
              <Text style={styles.title} accessibilityRole="header">
                A minha apólice
              </Text>
              {p ? (
                <Text style={styles.subtitle}>
                  Campanha {seasonLabel(p.windowStart)}
                </Text>
              ) : null}
            </View>
            {p ? <ListenButton tone="onDark" text={spoken(p)} /> : null}
          </View>
          {list.length > 1 ? (
            <View
              style={[styles.switcher, contentColumn]}
              accessibilityRole="tablist"
              accessibilityLabel="As minhas apólices"
            >
              {list.map((x) => {
                const on = x.id === p?.id;
                return (
                  <Pressable
                    key={x.id}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: on }}
                    onPress={() => router.setParams({ policyId: x.id })}
                    style={[styles.chip, on && styles.chipOn]}
                  >
                    <Text style={[styles.chipText, on && styles.chipTextOn]}>
                      {x.id.slice(-6)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ) : null}
        </View>

        <View style={[styles.body, contentColumn]}>
          {policies.isLoading ? (
            <Skeleton height={300} rounded={radius.lg} />
          ) : !p ? (
            policies.error ? (
              <ApiErrorAlert error={policies.error} />
            ) : (
              <View style={styles.emptyWrap}>
                <EmptyState
                  icon={ShieldOff}
                  title="Ainda não tem apólice"
                  text="Simule o seguro para saber quanto paga e quanto pode receber."
                  primary={{
                    label: "Simular o seguro",
                    onPress: () => router.navigate("/inicio/simular"),
                  }}
                />
              </View>
            )
          ) : (
            <>
              <Reveal index={0}>
                <Ticket policy={p} />
              </Reveal>
              <Reveal index={1}>
                {p.status === "PENDENTE_PAGAMENTO" ? (
                  <PendingPremiumCard policy={p} />
                ) : (
                  <RainLink policy={p} />
                )}
              </Reveal>
              {explanation ? (
                <Reveal index={2}>
                  <PlainExplanation
                    explanation={explanation}
                    title="Como funciona"
                  />
                </Reveal>
              ) : null}
              <Reveal index={3} style={styles.block}>
                <Text style={styles.caps}>Onde estamos</Text>
                <CurrentStep steps={p.timeline} />
                <SeeMore>
                  <Timeline steps={p.timeline} />
                </SeeMore>
              </Reveal>
              <PolicyPdfButton policy={p} />
              <MoreDetails policy={p} />
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

/** Resumo para «Ouvir»: só o que o bilhete mostra, com «kwanzas» por extenso para a voz do sistema. */
function spoken(p: ClientPolicy): string {
  const kz = (v: number) =>
    `${formatKzApp(v)
      .replace(/\s?Kz$/, "")
      .replace(/[\s\u202f\u00a0]/g, "")} kwanzas`;
  const head =
    p.status === "ACTIVA"
      ? `A sua lavra em ${p.farm.municipio} está protegida até ${formatDayMonthLong(p.windowEnd)}.`
      : `Apólice da lavra em ${p.farm.municipio}.`;
  return `${head} Pode receber até ${kz(p.capital)}. Você ${p.premium.farmerPaid ? "pagou" : "paga"} ${kz(p.premium.farmer)}. O patrocinador paga ${kz(p.premium.sponsor)}.`;
}

/** Bilhete da apólice: identificação em cima, valores depois do corte (meios-círculos nas pontas). */
function Ticket({ policy: p }: { policy: ClientPolicy }) {
  const active = p.status === "ACTIVA";
  const total = p.premium.farmer + p.premium.sponsor;
  const farmerShare = total > 0 ? p.premium.farmer / total : 0;
  // A barra do prémio cresce da esquerda ao abrir (0,45 s, uma vez; decisão 169).
  const reduced = useReducedMotion();
  const [grow] = useState(() => new Animated.Value(reduced ? 1 : 0));
  useEffect(() => {
    if (reduced) return grow.setValue(1);
    const a = Animated.timing(grow, {
      toValue: 1,
      duration: 450,
      delay: 200,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    a.start();
    return () => a.stop();
  }, [grow, reduced]);
  return (
    <View style={styles.ticket}>
      <View style={styles.ticketTop}>
        <View style={styles.flex}>
          <Text style={styles.caps}>{productHeading(p.direction, p.crop)}</Text>
          <Text
            style={styles.policyNo}
            selectable
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.8}
          >
            {p.id}
          </Text>
          <Text style={styles.small}>
            {p.farm.municipio} · {formatDecimal(p.farm.areaHa)} ha
            {active
              ? ` · protegida até ${formatDayMonthLong(p.windowEnd)}`
              : ""}
          </Text>
        </View>
        {active ? (
          <View style={styles.activeTag}>
            <ShieldCheck size={16} color={colors.primary} weight="fill" />
            <Text style={styles.activeText}>ACTIVA</Text>
          </View>
        ) : (
          <StatusBadge kind="policy" status={p.status} />
        )}
      </View>

      <View style={styles.cut} importantForAccessibility="no-hide-descendants">
        <View style={[styles.notch, styles.notchLeft]} />
        <View style={styles.dash} />
        <View style={[styles.notch, styles.notchRight]} />
      </View>

      <View style={styles.ticketBottom}>
        <Text style={styles.caps}>Pode receber até</Text>
        <Text style={styles.money}>{formatKzApp(p.capital)}</Text>
        <Text style={styles.small}>
          Você {p.premium.farmerPaid ? "pagou" : "paga"}{" "}
          <Text style={styles.legendValue}>
            {formatKzApp(p.premium.farmer)}
          </Text>
          ; o resto do prémio é do patrocinador.
        </Text>
        <SeeMore>
          <Animated.View
            style={[
              styles.split,
              { transformOrigin: "left", transform: [{ scaleX: grow }] },
            ]}
            accessible
            accessibilityRole="image"
            accessibilityLabel={`Prémio: você paga ${formatKzApp(p.premium.farmer)}, o patrocinador paga ${formatKzApp(p.premium.sponsor)}.`}
          >
            <View
              style={[
                styles.splitPart,
                { flex: farmerShare, backgroundColor: colors.primary },
              ]}
            />
            <View
              style={[
                styles.splitPart,
                { flex: 1 - farmerShare, backgroundColor: colors.primaryDeep },
              ]}
            />
          </Animated.View>
          <View style={styles.splitLegend}>
            <View style={styles.flex}>
              <Text style={styles.legendValue}>
                {formatKzApp(p.premium.farmer)}
              </Text>
              <View style={styles.legendRow}>
                <View
                  style={[styles.dot, { backgroundColor: colors.primary }]}
                />
                <Text style={styles.small}>
                  Você {p.premium.farmerPaid ? "pagou" : "paga"}
                </Text>
              </View>
            </View>
            <View style={styles.flex}>
              <Text style={styles.legendValue}>
                {formatKzApp(p.premium.sponsor)}
              </Text>
              <View style={styles.legendRow}>
                <View
                  style={[styles.dot, { backgroundColor: colors.primaryDeep }]}
                />
                <Text style={styles.small}>Patrocinador</Text>
              </View>
            </View>
          </View>
          <Text style={styles.small}>
            Prémio total {formatKzApp(p.premium.total)}
          </Text>
        </SeeMore>
      </View>
    </View>
  );
}

/** «Onde estamos» numa frase: o passo a decorrer (ou o último feito); a linha do tempo inteira fica em «Ver mais detalhes». */
function CurrentStep({ steps }: { steps: ClientPolicy["timeline"] }) {
  const now =
    steps.find((x) => x.state === "ACTUAL") ??
    [...steps].reverse().find((x) => x.state === "FEITO") ??
    steps[0];
  if (!now) return null;
  const n = steps.indexOf(now) + 1;
  return (
    <View
      style={styles.stepNow}
      accessible
      accessibilityLabel={`Passo ${n} de ${steps.length}: ${now.label}`}
    >
      <View style={styles.stepDot} />
      <View style={styles.flex}>
        <Text style={styles.stepText}>{now.label}</Text>
        <Text style={styles.small}>
          Passo {n} de {steps.length}
          {now.at ? ` · ${formatDateWat(now.at)}` : ""}
        </Text>
      </View>
    </View>
  );
}

/** A chuva até hoje numa linha, a abrir o detalhe (indicador, nunca decisão). */
function RainLink({ policy }: { policy: ClientPolicy }) {
  const rain = useRainIndex(policy.id);
  const r = rain.data;
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel="Chuva na sua zona. Ver detalhe."
      onPress={() =>
        router.push({
          pathname: "/apolice/chuva",
          params: { policyId: policy.id },
        })
      }
      style={({ pressed }) => [
        styles.rainLink,
        pressed && { transform: [{ scale: 0.98 }] },
      ]}
    >
      <View style={styles.rainDisc}>
        <CloudRain
          size={28}
          color={colors.sand}
          duotoneColor={colors.chartRain}
          duotoneOpacity={1}
        />
      </View>
      <View style={styles.flex}>
        <Text style={styles.caps}>Chuva na sua zona</Text>
        {!r ? (
          rain.error ? (
            <ApiErrorAlert error={rain.error} />
          ) : (
            <Skeleton height={24} />
          )
        ) : r.phase === "ANTES_DA_EPOCA" ? (
          <Text style={styles.text}>
            A medição começa a {formatDayMonthLong(policy.windowStart)}.
          </Text>
        ) : (
          <Text style={styles.text}>
            <Text style={styles.rainNum}>{Math.round(r.accumulatedMm)} mm</Text>{" "}
            até hoje · limite {Math.round(r.triggerMm)} mm
          </Text>
        )}
      </View>
      <ArrowRight size={22} color={colors.primary} />
    </Pressable>
  );
}

/** «Ver mais» (decisão 144): os dados que o agricultor raramente precisa, mas que a cooperativa ou o balcão pedem. */
function MoreDetails({ policy: p }: { policy: ClientPolicy }) {
  const rain = useRainIndex(p.id).data;
  return (
    <SeeMore>
      <SeeMoreRow k="N.º da apólice" v={p.id} />
      <SeeMoreRow
        k="Cobertura"
        v={`${formatDayMonthShort(p.windowStart)} – ${formatDayMonthShort(p.windowEnd)}`}
      />
      <SeeMoreRow
        k="Lavra"
        v={`${p.farm.municipio} · ${formatDecimal(p.farm.areaHa)} ha`}
      />
      <SeeMoreRow
        k={`Recebe ${paySide(p.direction)} de`}
        v={`${String(Math.round(p.triggerMm * 10) / 10).replace(".", ",")} mm`}
      />
      {p.normalMm ? (
        <SeeMoreRow
          k="Chuva normal da estação"
          v={`${Math.round(p.normalMm)} mm`}
        />
      ) : null}
      {p.farm.referencePoint ? (
        <SeeMoreRow k="Estação de referência" v={p.farm.referencePoint} />
      ) : null}
      {rain ? (
        <SeeMoreRow
          k="Fontes"
          v={`${rain.source} · confirmado com ${rain.confirmationSource}`}
        />
      ) : null}
      {rain ? (
        <SeeMoreRow k="Actualizado" v={formatDateWat(rain.updatedAt)} />
      ) : null}
    </SeeMore>
  );
}

const NOTCH = 16;

const styles = StyleSheet.create({
  stepNow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
  },
  stepDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.primary,
    borderWidth: 3,
    borderColor: colors.accent,
  },
  stepText: { fontFamily: fonts.bodyBold, fontSize: 17, color: colors.text },
  root: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  header: {
    backgroundColor: colors.primaryDeep,
    paddingHorizontal: 20,
    paddingBottom: 88,
    gap: 16,
  },
  headerRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  title: {
    fontFamily: fonts.displayBold,
    fontSize: 25,
    lineHeight: 30,
    letterSpacing: -0.4,
    color: colors.sand,
  },
  subtitle: {
    fontFamily: fonts.bodyItalic,
    fontSize: 15,
    lineHeight: 20,
    color: "rgba(255,255,255,0.8)",
    marginTop: 4,
  },
  iconBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  switcher: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    minHeight: 40,
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  chipOn: { backgroundColor: colors.accent },
  chipText: { fontFamily: fonts.mono, fontSize: 14, color: colors.sand },
  chipTextOn: { color: colors.primaryDeep, fontFamily: fonts.bodyBold },

  body: { paddingHorizontal: 20, marginTop: -64, gap: 24 },
  emptyWrap: {
    backgroundColor: colors.bg,
    borderRadius: radius.lg,
    paddingTop: 8,
  },
  block: { gap: 12 },
  caps: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    lineHeight: 16,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: colors.text2,
  },
  text: {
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

  ticket: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    shadowColor: colors.primaryDeep,
    shadowOpacity: 0.1,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
  },
  ticketTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 24,
    paddingBottom: 16,
  },
  policyNo: {
    fontFamily: fonts.mono,
    fontSize: 16,
    lineHeight: 24,
    color: colors.text,
    marginTop: 6,
    marginBottom: 2,
  },
  activeTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    height: 32,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
  },
  activeText: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    letterSpacing: 1,
    color: colors.primaryDeep,
  },
  cut: { height: NOTCH * 2, justifyContent: "center" },
  notch: {
    position: "absolute",
    width: NOTCH * 2,
    height: NOTCH * 2,
    borderRadius: NOTCH,
    backgroundColor: colors.bg,
  },
  notchLeft: { left: -NOTCH },
  notchRight: { right: -NOTCH },
  dash: {
    marginHorizontal: NOTCH + 8,
    borderTopWidth: 2,
    borderStyle: "dashed",
    borderColor: "rgba(20,48,87,0.25)",
  },
  ticketBottom: { padding: 24, paddingTop: 12, gap: 10 },
  money: {
    fontFamily: fonts.displayBold,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -0.8,
    color: colors.text,
    fontVariant: ["tabular-nums"],
  },
  split: {
    flexDirection: "row",
    height: 12,
    borderRadius: 6,
    overflow: "hidden",
    gap: 3,
    marginTop: 6,
  },
  splitPart: { height: 12, borderRadius: 6 },
  splitLegend: { flexDirection: "row", gap: 12 },
  legendValue: {
    fontFamily: fonts.bodyBold,
    fontSize: 17,
    lineHeight: 22,
    color: colors.text,
    fontVariant: ["tabular-nums"],
  },
  legendRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  dot: { width: 10, height: 10, borderRadius: 5 },

  rainLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  rainDisc: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primaryDeep,
    alignItems: "center",
    justifyContent: "center",
  },
  rainNum: {
    fontFamily: fonts.displayBold,
    fontSize: 20,
    color: colors.chartRain,
  },
});
