import { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { TriangleAlert, Wheat } from "lucide-react-native";
import type { Kz } from "@shared/types";
import { hasCode, useActiveProduct, useCreateQuote, useFarms } from "@/api";
import { HistoryGrid } from "@/components/quote/HistoryGrid";
import { PlainExplanation } from "@/components/domain/PlainExplanation";
import { PayoutSimulator } from "@/components/quote/PayoutSimulator";
import { WindowClosedState } from "@/components/states/FlowStates";
import { Alert, ApiErrorAlert, Badge, Button, CapitalSelector, Card, ScreenHeader, Skeleton } from "@/components/ui";
import { formatDateWat, formatDayMonthLong } from "@/lib/dates";
import { formatDecimal, formatKzNumber, formatKzApp, formatPct } from "@/lib/money";
import { colors, fonts, contentColumn, useSideGutter } from "@/theme";

/** C3 · Simular o seguro (RN-10 a RN-13). Textos de design/screens/C3-Simular.dc.html. */
export default function Simular() {
  const gutter = useSideGutter(); // iPad: botões do rodapé alinhados com a coluna
  const { farmId } = useLocalSearchParams<{ farmId?: string }>();
  const product = useActiveProduct();
  const farms = useFarms();
  const quote = useCreateQuote();
  const [capital, setCapital] = useState<Kz | null>(null);
  const lastKey = useRef("");

  const farm = farms.data?.find((f) => f.id === farmId) ?? farms.data?.at(-1);
  const chosen = capital ?? product.data?.capitalOptions.at(-1) ?? null;

  useEffect(() => {
    if (!farm || !chosen) return;
    const key = `${farm.id}:${chosen}`;
    if (lastKey.current === key) return;
    lastKey.current = key;
    quote.mutate({ farmId: farm.id, capital: chosen });
  }, [farm, chosen, quote]);

  // Sem lavra: primeiro registar a lavra (C2).
  useEffect(() => {
    if (farms.data && farms.data.length === 0) router.replace("/lavra");
  }, [farms.data]);

  if (hasCode(quote.error, "JANELA_FECHADA")) {
    return (
      <View style={styles.root}>
        <ScreenHeader title="Simular o seguro" />
        <WindowClosedState product={product.data} />
      </View>
    );
  }

  const p = product.data;
  const q = quote.data && quote.data.capital === chosen ? quote.data : null;

  return (
    <View style={styles.root}>
      <ScreenHeader title="Simular o seguro" right={p?.demo ? <Badge label="Valores de demonstração" tone="gray" /> : null} />
      <ScrollView contentContainerStyle={[styles.body, contentColumn]}>
        {farm ? (
          <Card style={styles.farm}>
            <Wheat size={22} color={colors.secondary} strokeWidth={1.75} />
            <Text style={styles.farmText}>
              <Text style={styles.strong}>Lavra em {farm.municipio}</Text> · {formatDecimal(farm.areaHa)} ha · massango
            </Text>
            <Pressable accessibilityRole="link" accessibilityLabel="Mudar de lavra" hitSlop={12} onPress={() => router.push("/inicio/lavras")}>
              <Text style={styles.link}>Mudar</Text>
            </Pressable>
          </Card>
        ) : (
          <Skeleton height={52} />
        )}

        {product.error ? <ApiErrorAlert error={product.error} /> : null}
        {p ? (
          <CapitalSelector options={p.capitalOptions} value={chosen} onChange={setCapital} />
        ) : (
          <Skeleton height={110} />
        )}

        <Card style={styles.section} accessibilityLabel="Prémio">
          <Text style={styles.caps}>O que paga</Text>
          {q ? (
            <>
              <View style={styles.bigRow}>
                <Text style={styles.big}>{formatKzNumber(q.premium.farmer)}</Text>
                <Text style={styles.bigUnit}>Kz</Text>
                <Text style={styles.once}>uma vez</Text>
              </View>
              <View style={styles.bar} accessible={false}>
                <View style={[styles.barFill, { width: `${(q.premium.farmer / q.premium.total) * 100}%` }]} />
              </View>
              <View style={styles.split}>
                <Text style={styles.splitText}>
                  <Text style={styles.strong}>{formatKzApp(q.premium.farmer)}</Text> você ({Math.round((q.premium.farmer / q.premium.total) * 100)}%)
                </Text>
                <Text style={[styles.splitText, { color: colors.text2 }]}>
                  <Text style={[styles.strong, { color: colors.text }]}>{formatKzApp(q.premium.sponsor)}</Text> patrocinador ({Math.round((q.premium.sponsor / q.premium.total) * 100)}%)
                </Text>
              </View>
              <Text style={styles.small}>
                Prémio total {formatKzApp(q.premium.total)}
                {` (${formatPct((q.premium.total / q.capital) * 100)}% do capital)`}.
              </Text>
            </>
          ) : quote.error ? (
            <ApiErrorAlert error={quote.error} />
          ) : (
            <Skeleton height={90} />
          )}
        </Card>

        {q?.explanation ? <PlainExplanation explanation={q.explanation} /> : null}

        <Card style={styles.section} accessibilityLabel="Quanto pode receber">
          <Text style={styles.caps}>Quanto pode receber</Text>
          {p ? (
            <Text style={styles.text}>
              Medimos a chuva na sua zona de{" "}
              <Text style={styles.strong}>
                {formatDayMonthLong(p.windowStart)} a {formatDayMonthLong(p.windowEnd)}
              </Text>
              .
            </Text>
          ) : null}
          {p && q ? <PayoutSimulator product={p} capital={q.capital} table={q.table} /> : <Skeleton height={220} />}
        </Card>

        <Card style={styles.section} accessibilityLabel="Histórico">
          <Text style={styles.caps}>Nos anos passados</Text>
          {p && (q ?? p).history.totalYears > 0 ? <HistoryGrid history={(q ?? p).history} source={p.primarySource} /> : <Skeleton height={80} />}
        </Card>

        <Alert tone="warn" title="Atenção:" icon={<TriangleAlert size={20} color={colors.warningFg} strokeWidth={1.75} />}>
          o seguro olha para a chuva da zona, não para a sua lavra. Pode chover pouco na sua lavra e mais na zona medida. Se isso acontecer, pode reclamar e o caso é analisado.
        </Alert>
        {q ? <Text style={styles.small}>Simulação válida 7 dias, até {formatDateWat(q.validUntil)}.</Text> : null}
      </ScrollView>

      <View style={[styles.footer, gutter ? { paddingHorizontal: 20 + gutter } : null]}>
        <Button
          label="Continuar para aderir"
          disabled={!q}
          loading={quote.isPending}
          loadingLabel="A calcular…"
          onPress={() => q && router.push({ pathname: "/inicio/adesao/[quoteId]", params: { quoteId: q.id } })}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  body: { padding: 20, gap: 18, paddingBottom: 32 },
  farm: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12, paddingHorizontal: 14 },
  farmText: { flex: 1, fontFamily: fonts.body, fontSize: 15, color: colors.text },
  link: { fontFamily: fonts.bodySemibold, fontSize: 15, color: colors.info },
  strong: { fontFamily: fonts.bodyBold },
  section: { padding: 18, gap: 12 },
  caps: { fontFamily: fonts.bodySemibold, fontSize: 12, letterSpacing: 0.72, textTransform: "uppercase", color: colors.text2 },
  bigRow: { flexDirection: "row", alignItems: "baseline", gap: 8 },
  big: { fontFamily: fonts.displayBold, fontSize: 36, color: colors.primary, fontVariant: ["tabular-nums"] },
  bigUnit: { fontFamily: fonts.bodySemibold, fontSize: 16, color: colors.primary },
  once: { fontFamily: fonts.body, fontSize: 14, color: colors.text2 },
  bar: { height: 10, borderRadius: 999, backgroundColor: colors.primaryTint, overflow: "hidden" },
  barFill: { height: 10, backgroundColor: colors.primary },
  split: { flexDirection: "row", justifyContent: "space-between", flexWrap: "wrap", gap: 6 },
  splitText: { fontFamily: fonts.body, fontSize: 14, color: colors.text, fontVariant: ["tabular-nums"] },
  small: { fontFamily: fonts.body, fontSize: 14, color: colors.text2, fontVariant: ["tabular-nums"] },
  text: { fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: colors.text },
  footer: { paddingTop: 12, paddingHorizontal: 20, paddingBottom: 16, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border },
});
