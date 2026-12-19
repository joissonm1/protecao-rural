import { useEffect, useRef, useState } from "react";
import { cropName } from "@shared/lib/copy/direction";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { TriangleAlert, Wheat } from "@/components/icons";
import type { Kz } from "@shared/types";
import { hasCode, useActiveProduct, useCreateQuote, useFarms, usePolicies } from "@/api";
import { HistoryGrid } from "@/components/quote/HistoryGrid";
import { PlainExplanation } from "@/components/domain/PlainExplanation";
import { PayoutSimulator } from "@/components/quote/PayoutSimulator";
import { WindowClosedState } from "@/components/states/FlowStates";
import { Alert, ApiErrorAlert, Badge, Button, CapitalSelector, Card, ScreenHeader, SeeMore, SeeMoreRow, Skeleton } from "@/components/ui";
import { formatDateWat, formatDayMonthLong } from "@/lib/dates";
import { formatDecimal, formatKzNumber, formatKzApp, formatPct } from "@/lib/money";
import { colors, fonts, contentColumn, useSideGutter } from "@/theme";

/**
 * C3 · Simular o seguro (RN-10 a RN-13). Textos de design/screens/C3-Simular.dc.html.
 * Decisão 144: à vista o que paga e quanto pode receber; a divisão com o patrocinador, o prémio total,
 * os anos passados e a validade ficam em «Ver mais».
 */
export default function Simular() {
  const gutter = useSideGutter(); // iPad: botões do rodapé alinhados com a coluna
  const { farmId } = useLocalSearchParams<{ farmId?: string }>();
  const farms = useFarms();
  const quote = useCreateQuote();
  const [capital, setCapital] = useState<Kz | null>(null);
  const lastKey = useRef("");

  const policies = usePolicies();
  // Apólice desta campanha numa lavra (RN-05: uma por lavra, produto e campanha).
  const policyOf = (id: string) => policies.data?.find((x) => x.farm.id === id && x.status !== "ENCERRADA" && x.status !== "CANCELADA");
  // Sem lavra escolhida, abre a última lavra ainda sem apólice (antes abria sempre a última, mesmo protegida).
  const farm =
    farms.data?.find((f) => f.id === farmId) ?? [...(farms.data ?? [])].reverse().find((f) => !policyOf(f.id)) ?? farms.data?.at(-1);
  const covered = farm ? policyOf(farm.id) : undefined;
  const protectedFarm = covered && covered.status !== "PENDENTE_PAGAMENTO" ? covered : undefined;
  // O produto é o da zona da lavra (Cunene: seca; Huíla: excesso de chuva; decisão 159).
  const product = useActiveProduct(farm?.id);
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
        {protectedFarm ? (
          <Alert tone="info" title="Esta lavra já está protegida.">
            Só pode ter uma apólice por lavra em cada campanha. Para proteger outra lavra, registe-a primeiro.
          </Alert>
        ) : null}
        {farm ? (
          <Card style={styles.farm}>
            <Wheat size={22} color={colors.secondary} strokeWidth={1.75} />
            <Text style={styles.farmText}>
              <Text style={styles.strong}>Lavra em {farm.municipio}</Text> · {formatDecimal(farm.areaHa)} ha · {cropName(farm.crop)}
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
              <Text style={styles.splitText}>O patrocinador paga o resto. Não há mais nada a pagar.</Text>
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

        <Alert tone="warn" title="Atenção:" icon={<TriangleAlert size={20} color={colors.warningFg} strokeWidth={1.75} />}>
          o seguro olha para a chuva da zona, não para a sua lavra. Pode chover pouco na sua lavra e mais na zona medida. Se isso acontecer, pode reclamar e o caso é analisado.
        </Alert>
        {q && p ? (
          <SeeMore>
            <SeeMoreRow k="Você paga" v={`${formatKzApp(q.premium.farmer)} (${Math.round((q.premium.farmer / q.premium.total) * 100)}%)`} />
            <SeeMoreRow k="Patrocinador paga" v={`${formatKzApp(q.premium.sponsor)} (${Math.round((q.premium.sponsor / q.premium.total) * 100)}%)`} />
            <SeeMoreRow k="Prémio total" v={`${formatKzApp(q.premium.total)} (${formatPct((q.premium.total / q.capital) * 100)}% do capital)`} />
            <SeeMoreRow k="Simulação válida até" v={formatDateWat(q.validUntil)} />
            <Text style={styles.caps}>Nos anos passados</Text>
            {(q ?? p).history.totalYears > 0 ? <HistoryGrid history={(q ?? p).history} source={p.primarySource} /> : null}
          </SeeMore>
        ) : null}
      </ScrollView>

      <View style={[styles.footer, gutter ? { paddingHorizontal: 20 + gutter } : null]}>
        {protectedFarm ? (
          <View style={styles.footerRow}>
            <Button variant="secondary" label="Ver a apólice" onPress={() => router.navigate({ pathname: "/apolice", params: { policyId: protectedFarm.id } })} />
            <Button label="Registar outra lavra" onPress={() => router.push({ pathname: "/lavra", params: { from: "inicio" } })} />
          </View>
        ) : (
        <Button
          label="Continuar para aderir"
          disabled={!q}
          loading={quote.isPending}
          loadingLabel="A calcular…"
          onPress={() => q && router.push({ pathname: "/inicio/adesao/[quoteId]", params: { quoteId: q.id } })}
        />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  body: { padding: 20, gap: 18, paddingBottom: 32 },
  footerRow: { gap: 10 },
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
