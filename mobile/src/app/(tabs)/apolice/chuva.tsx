import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { CloudRain, Hourglass, RadioTower, Satellite, TrendingDown, TrendingUp } from "lucide-react-native";
import { useClaims, usePolicies, useRainIndex } from "@/api";
import { RainChart } from "@/components/domain/RainChart";
import { Alert, ApiErrorAlert, Badge, Card, EmptyState, ScreenHeader, Skeleton, StateView } from "@/components/ui";
import { ArtMeasureRain } from "@/components/art";
import { formatDateTimeWat, formatDateWat, formatDayMonthLong } from "@/lib/dates";
import { formatKzApp } from "@/lib/money";
import { resultNone, resultRain } from "@shared/lib/copy/direction";
import { colors, fonts, contentColumn } from "@/theme";

const WEEK_MS = 7 * 86_400_000;

/**
 * C6 · Chuva na minha zona (RN-30 a RN-37). A chuva é um indicador: durante a época nunca dizemos
 * "vai receber"; o resultado só aparece quando a API dá a época por avaliada (claim).
 */
export default function Chuva() {
  const params = useLocalSearchParams<{ policyId?: string }>();
  const policies = usePolicies();
  const policyId = params.policyId ?? policies.data?.[0]?.id;
  const direction = policies.data?.find((x) => x.id === policyId)?.direction ?? "SECA";
  const rain = useRainIndex(policyId);
  const claims = useClaims(rain.data?.phase === "AVALIADA" ? policyId : undefined);
  const r = rain.data;

  if (!policyId && policies.data) {
    return (
      <View style={styles.root}>
        <ScreenHeader title="Chuva na minha zona" back />
        <EmptyState icon={CloudRain} art={<ArtMeasureRain width={240} />} title="Ainda não tem apólice" text="A chuva da sua zona aparece aqui depois de aderir ao seguro." />
      </View>
    );
  }

  if (r?.pendingConfirmation) {
    return (
      <View style={styles.root}>
        <ScreenHeader title="Chuva na minha zona" back />
        <StateView
          icon={Hourglass}
          tone="info"
          title="Estamos a confirmar os dados"
          text={
            r.pendingConfirmation.reason === "CONFLITO_FONTES"
              ? `As fontes de chuva da sua zona não concordam. Um técnico está a analisar. Resposta até ${formatDateWat(r.pendingConfirmation.answerBy)}.`
              : `Os dados da sua zona estão a ser confirmados. Resposta até ${formatDateWat(r.pendingConfirmation.answerBy)}.`
          }
        />
      </View>
    );
  }

  const diff = r ? Math.round(r.accumulatedMm - r.normalToDateMm) : 0;
  const claim = claims.data?.[0];

  return (
    <View style={styles.root}>
      <ScreenHeader title="Chuva na minha zona" back />
      {!r ? (
        <View style={styles.body}>{rain.error ? <ApiErrorAlert error={rain.error} /> : <Skeleton height={320} />}</View>
      ) : (
        <ScrollView contentContainerStyle={[styles.body, contentColumn]} refreshControl={<RefreshControl refreshing={rain.isRefetching} onRefresh={() => void rain.refetch()} />}>
          <View style={styles.head}>
            <Text style={styles.small}>Chuva desde {formatDayMonthLong(r.dekads[0]?.start ?? r.updatedAt)}</Text>
            <View style={styles.bigRow}>
              <Text style={styles.big}>{Math.round(r.accumulatedMm)}</Text>
              <Text style={styles.unit}>mm</Text>
              {r.phase !== "ANTES_DA_EPOCA" && diff !== 0 ? (
                <Badge
                  label={`${Math.abs(diff)} mm ${diff < 0 ? "abaixo" : "acima"} do normal`}
                  tone={diff < 0 ? "warn" : "ok"}
                  icon={diff < 0 ? TrendingDown : TrendingUp}
                />
              ) : null}
            </View>
            {r.simulated ? <Badge label="Dados simulados" tone="warn" /> : null}
          </View>

          <Card style={styles.chart}>
            <RainChart index={r} />
          </Card>

          {r.phase === "ANTES_DA_EPOCA" ? (
            <Alert tone="info">A medição da chuva começa a {formatDayMonthLong(r.dekads[0]?.start ?? r.updatedAt)}.</Alert>
          ) : r.phase === "DURANTE" ? (
            <DuringAlert updatedAt={r.updatedAt} windowEnd={r.dekads.at(-1)?.start} />
          ) : claim ? (
            claim.status === "APROVADO" && claim.amount ? (
              <Alert tone="success">{`${resultRain(direction, Math.round(claim.rainMm ?? r.accumulatedMm))}. Vai receber ${formatKzApp(claim.amount)}.`}</Alert>
            ) : claim.status === "SEM_PAGAMENTO" ? (
              <Alert tone="info">{resultNone(direction, Math.round(claim.rainMm ?? r.accumulatedMm))}</Alert>
            ) : (
              <Alert tone="info">O resultado da sua zona está em análise. Avisamos por SMS.</Alert>
            )
          ) : claims.isLoading ? (
            <Skeleton height={60} />
          ) : (
            <Alert tone="info">A época terminou. O resultado está a ser calculado.</Alert>
          )}

          <Card style={styles.sources}>
            <View style={styles.srcRow}>
              <Satellite size={20} color={colors.primary} strokeWidth={1.75} />
              <Text style={styles.text}>
                <Text style={styles.strong}>Satélite {r.source}</Text> · ponto da sua lavra
              </Text>
            </View>
            <View style={styles.srcRow}>
              <RadioTower size={20} color={colors.primary} strokeWidth={1.75} />
              <Text style={styles.text}>
                Confirmado com <Text style={styles.strong}>{r.confirmationSource}</Text>
              </Text>
            </View>
            <Text style={styles.caption}>Última actualização: {formatDateTimeWat(r.updatedAt, ", ")}</Text>
          </Card>
        </ScrollView>
      )}
    </View>
  );
}

/** "Ainda faltam N semanas. Por agora não há decisão de pagamento: o resultado sai depois de 31 de Março." */
function DuringAlert({ updatedAt, windowEnd }: { updatedAt: string; windowEnd?: string }) {
  const end = windowEnd ? Date.parse(windowEnd) + 10 * 86_400_000 : NaN;
  const weeks = Number.isFinite(end) ? Math.max(1, Math.ceil((end - Date.parse(updatedAt)) / WEEK_MS)) : null;
  const endLabel = windowEnd ? formatDayMonthLong(new Date(end).toISOString()) : "o fim da época";
  return (
    <Alert tone="info">
      {weeks ? `Ainda faltam ${weeks} ${weeks === 1 ? "semana" : "semanas"}. ` : ""}
      <Text style={{ fontFamily: fonts.bodyBold }}>Por agora não há decisão de pagamento</Text>: o resultado sai depois de {endLabel}.
    </Alert>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  body: { padding: 20, gap: 16, paddingBottom: 32 },
  head: { gap: 6 },
  small: { fontFamily: fonts.body, fontSize: 14, color: colors.text2 },
  bigRow: { flexDirection: "row", alignItems: "baseline", flexWrap: "wrap", gap: 8 },
  big: { fontFamily: fonts.displayBold, fontSize: 44, color: colors.text, fontVariant: ["tabular-nums"] },
  unit: { fontFamily: fonts.bodySemibold, fontSize: 18, color: colors.text },
  chart: { paddingTop: 16, paddingHorizontal: 12, paddingBottom: 8 },
  sources: { gap: 10 },
  srcRow: { flexDirection: "row", gap: 10, alignItems: "center" },
  text: { flex: 1, fontFamily: fonts.body, fontSize: 15, color: colors.text },
  strong: { fontFamily: fonts.bodyBold },
  caption: { fontFamily: fonts.body, fontSize: 12, color: colors.text2 },
});
