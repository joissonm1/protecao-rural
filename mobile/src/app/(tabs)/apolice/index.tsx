import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Bell, ChevronRight, CircleCheck, ShieldOff } from "lucide-react-native";
import type { ClientPolicy } from "@shared/types";
import { usePolicies, usePolicyExplanation, useRainIndex } from "@/api";
import { PendingPremiumCard } from "@/components/domain/PendingPremiumCard";
import { PlainExplanation } from "@/components/domain/PlainExplanation";
import { PolicyPdfButton } from "@/components/domain/PolicyPdfButton";
import { RainGauge } from "@/components/domain/RainGauge";
import { Timeline } from "@/components/domain/Timeline";
import { ApiErrorAlert, Card, EmptyState, ScreenHeader, Skeleton, StatusBadge } from "@/components/ui";
import { ArtProtectField } from "@/components/art";
import { formatDateWat, formatDayMonthLong, formatDayMonthShort } from "@/lib/dates";
import { formatDecimal, formatKzApp } from "@/lib/money";
import { paySide, productHeading } from "@shared/lib/copy/direction";
import { colors, fonts, radius, TOUCH_MIN, contentColumn } from "@/theme";

/** C5 · A minha apólice + PDF. Textos de C5-Apolice.dc.html. */
export default function Apolice() {
  const policies = usePolicies();
  // Com mais de uma apólice (decisão 97), o Início abre a escolhida e os botões em cima trocam entre elas.
  const { policyId } = useLocalSearchParams<{ policyId?: string }>();
  const list = policies.data ?? [];
  const p = list.find((x) => x.id === policyId) ?? list[0];
  const explanation = usePolicyExplanation(p?.id).data;

  return (
    <View style={styles.root}>
      <ScreenHeader
        title="A minha apólice"
        right={
          <Pressable accessibilityRole="button" accessibilityLabel="Avisos" onPress={() => router.navigate("/avisos")} style={styles.iconBtn} hitSlop={4}>
            <Bell size={22} color={colors.primary} strokeWidth={1.75} />
          </Pressable>
        }
      />
      {policies.isLoading ? (
        <View style={styles.body}>
          <Skeleton height={170} rounded={radius.card} />
          <Skeleton height={140} rounded={radius.card} />
        </View>
      ) : !p ? (
        policies.error ? (
          <View style={styles.body}>
            <ApiErrorAlert error={policies.error} />
          </View>
        ) : (
          <EmptyState
            icon={ShieldOff}
            art={<ArtProtectField width={260} />}
            title="Ainda não tem apólice"
            text="Simule o seguro para saber quanto paga e quanto pode receber."
            primary={{ label: "Simular o seguro", onPress: () => router.navigate("/inicio/simular") }}
          />
        )
      ) : (
        <ScrollView
          contentContainerStyle={[styles.body, contentColumn]}
          refreshControl={<RefreshControl refreshing={policies.isRefetching} onRefresh={() => void policies.refetch()} />}
        >
          {list.length > 1 ? (
            <View style={styles.switcher} accessibilityRole="tablist" accessibilityLabel="As minhas apólices">
              {list.map((x) => {
                const on = x.id === p.id;
                return (
                  <Pressable
                    key={x.id}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: on }}
                    onPress={() => router.setParams({ policyId: x.id })}
                    style={[styles.chip, on && styles.chipOn]}
                  >
                    <Text style={[styles.chipText, on && styles.chipTextOn]}>{x.id.slice(-6)}</Text>
                  </Pressable>
                );
              })}
            </View>
          ) : null}
          <PolicyHero policy={p} />
          {explanation ? <PlainExplanation explanation={explanation} title="O que este seguro cobre" /> : null}
          {p.status === "PENDENTE_PAGAMENTO" ? <PendingPremiumCard policy={p} /> : <RainCard policy={p} />}
          <Card style={styles.section} accessibilityLabel="Estado do processo">
            <Text style={styles.caps}>Onde estamos</Text>
            <Timeline steps={p.timeline} />
          </Card>
          <PolicyPdfButton policy={p} />
        </ScrollView>
      )}
    </View>
  );
}

function PolicyHero({ policy: p }: { policy: ClientPolicy }) {
  return (
    <View style={styles.hero} accessible accessibilityLabel={`Apólice ${p.id}`}>
      <View style={styles.heroTop}>
        <Text style={styles.heroKicker}>{productHeading(p.direction, p.crop)}</Text>
        {p.status === "ACTIVA" ? (
          <View style={styles.activeBadge}>
            <CircleCheck size={14} color={colors.primaryHover} strokeWidth={2} />
            <Text style={styles.activeText}>Activa</Text>
          </View>
        ) : (
          <StatusBadge kind="policy" status={p.status} />
        )}
      </View>
      <Text style={styles.heroNumber} selectable>
        {p.id}
      </Text>
      <View style={styles.heroGrid}>
        <Cell k="Capital" v={formatKzApp(p.capital)} />
        <Cell k="Cobertura" v={`${formatDayMonthShort(p.windowStart)} – ${formatDayMonthShort(p.windowEnd)}`} />
        <Cell k="Lavra" v={`${p.farm.municipio} · ${formatDecimal(p.farm.areaHa)} ha`} />
        <Cell k={`Recebe ${paySide(p.direction)} de`} v={`${p.triggerMm} mm`} />
      </View>
    </View>
  );
}

function Cell({ k, v }: { k: string; v: string }) {
  return (
    <View style={styles.cell}>
      <Text style={styles.cellK}>{k}</Text>
      <Text style={styles.cellV}>{v}</Text>
    </View>
  );
}

function RainCard({ policy }: { policy: ClientPolicy }) {
  const rain = useRainIndex(policy.id);
  const r = rain.data;
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel="Chuva na sua zona. Ver detalhe."
      onPress={() => router.push({ pathname: "/apolice/chuva", params: { policyId: policy.id } })}
      style={({ pressed }) => [styles.rainCard, pressed && { backgroundColor: colors.surfaceMuted }]}
    >
      <View style={styles.rainHead}>
        <Text style={styles.caps}>Chuva na sua zona</Text>
        <ChevronRight size={20} color={colors.primary} />
      </View>
      {!r ? (
        rain.error ? <ApiErrorAlert error={rain.error} /> : <Skeleton height={70} />
      ) : r.phase === "ANTES_DA_EPOCA" ? (
        <Text style={styles.text}>A medição da chuva começa a {formatDayMonthLong(policy.windowStart)}.</Text>
      ) : (
        <>
          <Text style={styles.text}>
            Até hoje choveu <Text style={styles.strong}>{Math.round(r.accumulatedMm)} mm</Text>. O normal até hoje é {Math.round(r.normalToDateMm)} mm.
          </Text>
          <RainGauge rainMm={r.accumulatedMm} normalMm={r.normalToDateMm} triggerMm={r.triggerMm} exitMm={r.exitMm} />
          <Text style={styles.caption}>
            Actualizado a {formatDateWat(r.updatedAt)} · {r.source} · confirmado com {r.confirmationSource}
          </Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  switcher: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    minHeight: TOUCH_MIN,
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipOn: { borderColor: colors.primary, backgroundColor: colors.primaryTint },
  chipText: { fontFamily: fonts.bodySemibold, fontSize: 14, color: colors.text2, fontVariant: ["tabular-nums"] },
  chipTextOn: { color: colors.primary },
  root: { flex: 1, backgroundColor: colors.bg },
  body: { padding: 20, gap: 16, paddingBottom: 32 },
  iconBtn: { width: TOUCH_MIN, height: TOUCH_MIN, alignItems: "center", justifyContent: "center", marginRight: -12 },
  hero: { backgroundColor: colors.primary, borderRadius: radius.card, padding: 18, gap: 10 },
  heroTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  heroKicker: { fontFamily: fonts.bodySemibold, fontSize: 13, color: colors.primaryTint },
  activeBadge: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 10, minHeight: 26, borderRadius: radius.chip, backgroundColor: colors.accent },
  activeText: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.primaryHover },
  heroNumber: { fontFamily: fonts.displayBold, fontSize: 22, color: colors.surface, fontVariant: ["tabular-nums"] },
  heroGrid: { flexDirection: "row", flexWrap: "wrap", rowGap: 12 },
  cell: { width: "50%" },
  cellK: { fontFamily: fonts.body, fontSize: 13, color: colors.primaryTint },
  cellV: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.surface, fontVariant: ["tabular-nums"] },
  section: { padding: 16, gap: 12 },
  caps: { fontFamily: fonts.bodySemibold, fontSize: 12, letterSpacing: 0.72, textTransform: "uppercase", color: colors.text2 },
  rainCard: { padding: 16, gap: 12, borderRadius: radius.card, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, backgroundColor: colors.surface },
  rainHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  text: { fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: colors.text },
  strong: { fontFamily: fonts.bodyBold, fontVariant: ["tabular-nums"] },
  caption: { fontFamily: fonts.body, fontSize: 12, color: colors.text2 },
});
