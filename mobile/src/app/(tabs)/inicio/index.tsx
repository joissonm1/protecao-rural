import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { Animated, Easing, Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router, useIsFocused } from "expo-router";
import { ChevronRight, CircleDollarSign, Clock, CloudRain, LifeBuoy, MapPinned, ShieldCheck, Sprout } from "lucide-react-native";
import type { LucideIcon } from "lucide-react-native";
import { usePolicies, useRainIndex, useSession } from "@/api";
import { Skeleton } from "@/components/ui";
import { TipsCarousel } from "@/components/domain/TipsCarousel";
import { LanguagePicker } from "@/components/brand/LanguagePicker";
import { formatDayMonthLong } from "@/lib/dates";
import { useT, type MsgKey } from "@/i18n";
import { colors, fonts, radius, contentColumn, useReducedMotion } from "@/theme";
import { useTopInset } from "@/components/shell/insets";

/**
 * Início (decisões 114 e 141). Fotografia real do massango a toda a largura, com a saudação por cima; um painel
 * com o estado da protecção em palavras simples e, se estiver protegida, a chuva até hoje face ao limite
 * (indicador, nunca decisão: RN-89 e regra 3). Por baixo, uma lista curta de acções em vez de uma grelha de
 * cartões. Os números de detalhe ficam na Apólice e na Chuva.
 */
export default function Inicio() {
  const focused = useIsFocused();
  const session = useSession();
  const policies = usePolicies();
  const { t } = useT();
  const top = useTopInset();
  const reduce = useReducedMotion();
  const open = policies.data?.filter((x) => x.status !== "ENCERRADA" && x.status !== "CANCELADA") ?? [];
  const active = open.find((p) => p.status === "ACTIVA");
  const pending = open.find((p) => p.status === "PENDENTE_PAGAMENTO");
  const rain = useRainIndex(active?.id);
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
    Animated.timing(enter, { toValue: 1, duration: 450, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [enter, reduce]);
  const rise = (i: number) => ({
    opacity: enter,
    transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [20 + i * 10, 0] }) }],
  });

  const actions: { icon: LucideIcon; label: MsgKey; onPress: () => void }[] = [
    { icon: Sprout, label: "home.act.simulate", onPress: () => router.push("/inicio/simular") },
    { icon: MapPinned, label: "home.act.farms", onPress: () => router.push("/inicio/lavras") },
    { icon: CircleDollarSign, label: "home.act.payments", onPress: () => router.navigate("/avisos/pagamentos") },
    { icon: LifeBuoy, label: "home.act.help", onPress: () => router.push("/inicio/contactar") },
  ];

  return (
    <ScrollView style={styles.root} contentContainerStyle={{ paddingBottom: 32 }}>
      {focused ? <StatusBar style="light" /> : null}
      {/* Fotografia e saudação */}
      <View style={styles.photoWrap}>
        <Image source={require("../../../../assets/fotos/massango.jpg")} style={styles.photo} resizeMode="cover" accessibilityLabel="Espiga de massango na lavra" />
        <View style={styles.photoShade} />
        <View style={[styles.top, { paddingTop: top + 10 }]}>
          <View style={styles.flex}>
            <Text style={styles.hello}>{first ? t("home.hello", { name: first }) : t("home.helloAnon")}</Text>
          </View>
          <LanguagePicker tone="onPhoto" />
          <Pressable
            onPress={() => router.push("/inicio/perfil")}
            accessibilityRole="button"
            accessibilityLabel="Abrir o perfil e as definições"
            style={({ pressed }) => [styles.avatar, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.avatarText}>{initials ?? "?"}</Text>
          </Pressable>
        </View>
      </View>

      {/* Estado da protecção */}
      <Animated.View style={[styles.panelWrap, contentColumn, rise(0)]}>
        {policies.isLoading ? (
          <Skeleton height={180} rounded={20} />
        ) : active ? (
          <Pressable
            onPress={() => router.navigate({ pathname: "/apolice", params: { policyId: active.id } })}
            accessibilityRole="button"
            style={({ pressed }) => [styles.panel, styles.panelOn, pressed && styles.pressed]}
          >
            <View style={styles.pill}>
              <ShieldCheck size={16} color={colors.accent} strokeWidth={2} />
              <Text style={styles.pillText}>{t("home.protected")}</Text>
            </View>
            <Text style={styles.panelTitle}>{t("home.protectedTitle", { place: active.farm.municipio })}</Text>
            <Text style={styles.panelText}>{t("home.protectedText", { date: formatDayMonthLong(active.windowEnd) })}</Text>
            {/* Antes da época não há chuva medida: mostrar 0 mm assustaria. */}
            {rain.data && rain.data.phase !== "ANTES_DA_EPOCA" ? <RainLine mm={rain.data.accumulatedMm} limit={rain.data.triggerMm} /> : null}
            <View style={styles.link}>
              <Text style={styles.linkText}>{t("home.seePolicy")}</Text>
              <ChevronRight size={18} color={colors.accent} strokeWidth={2} />
            </View>
          </Pressable>
        ) : pending ? (
          <Pressable
            onPress={() => router.navigate({ pathname: "/apolice", params: { policyId: pending.id } })}
            accessibilityRole="button"
            style={({ pressed }) => [styles.panel, styles.panelWarn, pressed && styles.pressed]}
          >
            <View style={[styles.pill, { backgroundColor: colors.warningStripe }]}>
              <Clock size={16} color={colors.warningFg} strokeWidth={2} />
              <Text style={[styles.pillText, { color: colors.warningFg }]}>{t("coop.status.pending")}</Text>
            </View>
            <Text style={[styles.panelTitle, { color: colors.warningFg }]}>{t("home.pendingTitle")}</Text>
            <Text style={[styles.panelText, { color: colors.warningFg }]}>{t("home.pendingText", { place: pending.farm.municipio })}</Text>
            <View style={styles.link}>
              <Text style={[styles.linkText, { color: colors.warningFg }]}>{t("home.pendingCta")}</Text>
              <ChevronRight size={18} color={colors.warningFg} strokeWidth={2} />
            </View>
          </Pressable>
        ) : (
          <Pressable onPress={() => router.push("/inicio/simular")} accessibilityRole="button" style={({ pressed }) => [styles.panel, styles.panelOn, pressed && styles.pressed]}>
            <Text style={styles.panelTitle}>{t("home.emptyTitle")}</Text>
            <Text style={styles.panelText}>{t("home.emptyText")}</Text>
            <View style={styles.cta}>
              <Text style={styles.ctaText}>{t("common.start")}</Text>
            </View>
          </Pressable>
        )}
      </Animated.View>

      {/* Acções: lista simples */}
      <Animated.View style={[styles.section, contentColumn, rise(1)]}>
        <Text style={styles.sectionTitle}>{t("home.actions")}</Text>
        <View style={styles.list}>
          {active ? (
            <Action
              icon={CloudRain}
              label={t("tabs.rain")}
              first
              onPress={() => router.navigate({ pathname: "/apolice/chuva", params: { policyId: active.id } })}
            />
          ) : null}
          {actions.map((a, i) => (
            <Action key={a.label} icon={a.icon} label={t(a.label)} first={!active && i === 0} onPress={a.onPress} />
          ))}
        </View>
      </Animated.View>

      <Animated.View style={rise(2)}>
        <TipsCarousel />
      </Animated.View>
    </ScrollView>
  );
}

/** Chuva até hoje face ao limite: uma barra, sem previsão (regra 3). */
function RainLine({ mm, limit }: { mm: number; limit: number }) {
  const { t } = useT();
  const pct = Math.max(0, Math.min(1, limit > 0 ? mm / (limit * 1.5) : 0));
  const mark = Math.min(1, 1 / 1.5);
  return (
    <View style={styles.rain} accessible accessibilityLabel={`${t("home.rainSoFar")}: ${Math.round(mm)} mm. ${t("home.rainLimit", { limit: Math.round(limit) })}`}>
      <View style={styles.rainHead}>
        <Text style={styles.rainLabel}>{t("home.rainSoFar")}</Text>
        <Text style={styles.rainValue}>{Math.round(mm)} mm</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct * 100}%` }]} />
        <View style={[styles.mark, { left: `${mark * 100}%` }]} />
      </View>
      <Text style={styles.rainNote}>{t("home.rainLimit", { limit: Math.round(limit) })}</Text>
    </View>
  );
}

function Action({ icon: Icon, label, onPress, first }: { icon: LucideIcon; label: string; onPress: () => void; first?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.action, !first && styles.actionLine, pressed && { backgroundColor: colors.surfaceMuted }]}
    >
      <View style={styles.actionIcon}>
        <Icon size={22} color={colors.primary} strokeWidth={1.75} />
      </View>
      <Text style={styles.actionLabel}>{label}</Text>
      <ChevronRight size={20} color={colors.text3} strokeWidth={1.75} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  photoWrap: { height: 300, backgroundColor: colors.primaryDeep },
  photo: { position: "absolute", top: 0, left: 0, width: "100%", height: "100%" },
  photoShade: { position: "absolute", top: 0, left: 0, right: 0, height: 120, backgroundColor: "rgba(11,32,18,0.35)" },
  top: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 20 },
  hello: { fontFamily: fonts.displayBold, fontSize: 28, color: colors.surface },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.accent, alignItems: "center", justifyContent: "center" },
  avatarText: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.primaryInk },
  panelWrap: { marginTop: -72, paddingHorizontal: 16 },
  panel: { borderRadius: 20, padding: 20, gap: 10 },
  panelOn: { backgroundColor: colors.primaryDeep },
  panelWarn: { backgroundColor: colors.warningBg, borderWidth: 1, borderColor: colors.warningStripe },
  pressed: { opacity: 0.94 },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    backgroundColor: "rgba(232,176,74,0.16)",
    borderRadius: radius.chip,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  pillText: { fontFamily: fonts.bodySemibold, fontSize: 13, color: colors.accent },
  panelTitle: { fontFamily: fonts.displayBold, fontSize: 24, lineHeight: 30, color: colors.surface },
  panelText: { fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: colors.textOnDark },
  link: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4, minHeight: 32 },
  linkText: { fontFamily: fonts.bodySemibold, fontSize: 16, color: colors.accent },
  cta: { alignSelf: "flex-start", backgroundColor: colors.accent, borderRadius: radius.control, paddingHorizontal: 22, paddingVertical: 12, marginTop: 6 },
  ctaText: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.primaryInk },
  rain: { marginTop: 6, gap: 8 },
  rainHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
  rainLabel: { fontFamily: fonts.body, fontSize: 14, color: colors.textOnDark },
  rainValue: { fontFamily: fonts.displayBold, fontSize: 24, color: colors.surface, fontVariant: ["tabular-nums"] },
  track: { height: 10, borderRadius: 5, backgroundColor: "rgba(255,255,255,0.14)", overflow: "visible" },
  fill: { height: 10, borderRadius: 5, backgroundColor: colors.chartRain },
  mark: { position: "absolute", top: -4, width: 3, height: 18, borderRadius: 2, backgroundColor: colors.accent, marginLeft: -1.5 },
  rainNote: { fontFamily: fonts.body, fontSize: 14, color: colors.textOnDark },
  section: { paddingHorizontal: 16, marginTop: 28, gap: 12 },
  sectionTitle: { fontFamily: fonts.displayBold, fontSize: 22, color: colors.text },
  list: { backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border, overflow: "hidden" },
  action: { flexDirection: "row", alignItems: "center", gap: 14, minHeight: 60, paddingHorizontal: 16 },
  actionLine: { borderTopWidth: 1, borderTopColor: colors.borderSubtle },
  actionIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.primaryTint, alignItems: "center", justifyContent: "center" },
  actionLabel: { flex: 1, fontFamily: fonts.bodySemibold, fontSize: 17, color: colors.text },
});
