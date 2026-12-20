import { useEffect, useRef, useState } from "react";
import { cropName } from "@shared/lib/copy/direction";
import { NOT_SOLD_HERE, QUOTE_BLOCKED_CODE, quoteBlockedText } from "@shared/lib/copy/quote-blocked";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { TriangleAlert, Wheat } from "@/components/icons";
import { FormulaCard } from "@/components/quote/FormulaCard";
import { previewPremium, previewTable } from "@shared/lib/sim/preview";
import type { Kz, Quote } from "@shared/types";
import {
  hasCode,
  useActiveProduct,
  useCreateQuote,
  useFarms,
  usePolicies,
} from "@/api";
import { HistoryGrid } from "@/components/quote/HistoryGrid";
import { PlainExplanation } from "@/components/domain/PlainExplanation";
import { PayoutSimulator } from "@/components/quote/PayoutSimulator";
import { WindowClosedState } from "@/components/states/FlowStates";
import {
  Alert,
  ApiErrorAlert,
  Badge,
  Button,
  CapitalSelector,
  Card,
  ScreenHeader,
  SeeMore,
  SeeMoreRow,
  Skeleton,
} from "@/components/ui";
import { formatDateWat, formatDayMonthLong } from "@/lib/dates";
import {
  formatDecimal,
  formatKzNumber,
  formatKzApp,
  formatPct,
} from "@/lib/money";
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
  const policyOf = (id: string) =>
    policies.data?.find(
      (x) =>
        x.farm.id === id &&
        x.status !== "ENCERRADA" &&
        x.status !== "CANCELADA",
    );
  // Sem lavra escolhida, abre a última lavra ainda sem apólice (antes abria sempre a última, mesmo protegida).
  const farm =
    farms.data?.find((f) => f.id === farmId) ??
    [...(farms.data ?? [])].reverse().find((f) => !policyOf(f.id)) ??
    farms.data?.at(-1);
  const covered = farm ? policyOf(farm.id) : undefined;
  const protectedFarm =
    covered && covered.status !== "PENDENTE_PAGAMENTO" ? covered : undefined;
  // O produto é o da zona e da cultura da lavra; com duas épocas (feijão), escolhe-se aqui (decisão 174).
  const [productId, setProductId] = useState<string | null>(null);
  const product = useActiveProduct(farm?.id, productId);
  const chosen = capital ?? product.data?.capitalOptions.at(-1) ?? null;
  const pid = product.data?.id ?? null;

  // Decisão 198: a API já diz que o produto não se vende nesta estação; não se pede cotação.
  const notSold = product.data?.sellable === false;
  // Decisão 201: o capital muda já no ecrã; a cotação da API segue com um pequeno atraso.
  const [debounced, setDebounced] = useState<number | null>(null);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(chosen), 350);
    return () => clearTimeout(t);
  }, [chosen]);
  useEffect(() => {
    if (!farm || !debounced || !pid || notSold) return;
    const key = `${farm.id}:${pid}:${debounced}`;
    if (lastKey.current === key) return;
    lastKey.current = key;
    quote.mutate({ farmId: farm.id, capital: debounced, productId: pid });
  }, [farm, debounced, pid, notSold, quote]);
  // Última cotação da API: dela sai a pré-visualização enquanto a nova não chega.
  const [baseQuote, setBaseQuote] = useState<Quote | null>(null);
  useEffect(() => {
    if (quote.data?.breakdown) setBaseQuote(quote.data);
  }, [quote.data]);
  useEffect(() => setBaseQuote(null), [pid, farm?.id]);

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
  const shown = q ?? baseQuote;
  const preview =
    shown?.breakdown && chosen && p
      ? previewPremium(shown.breakdown, chosen, p.subsidyPct, { capital: shown.capital, total: shown.premium.total })
      : null;
  const farmerNow = q ? q.premium.farmer : preview?.farmer;
  // R18: taxa acima do máximo, o produto não se vende nesta estação (decisão 196): explica-se em vez de esqueletos.
  const blockedText = notSold || hasCode(quote.error, QUOTE_BLOCKED_CODE)
    ? quoteBlockedText({
        crop: cropName(farm?.crop ?? "").toLowerCase(),
        station: farm?.referencePoint,
        hasOtherSeason: (p?.alternatives ?? []).some((a) => a.id !== p?.id && a.sellable !== false),
        reason: notSold ? p?.notSellableReason : null,
      })
    : null;
  // Decisão 200 (RN-04): a adesão fechada diz-se logo, com a frase da API; simula-se na mesma.
  const subscription = q?.subscription ?? p?.subscription;
  const subscriptionClosed = !blockedText && subscription?.open === false;

  return (
    <View style={styles.root}>
      <ScreenHeader
        title="Simular o seguro"
        right={
          p?.demo ? <Badge label="Valores de demonstração" tone="gray" /> : null
        }
      />
      <ScrollView contentContainerStyle={[styles.body, contentColumn]}>
        {protectedFarm ? (
          <Alert tone="info" title="Esta lavra já está protegida.">
            Só pode ter uma apólice por lavra em cada campanha. Para proteger
            outra lavra, registe-a primeiro.
          </Alert>
        ) : null}
        {farm ? (
          <Card style={styles.farm}>
            <Wheat size={22} color={colors.secondary} strokeWidth={1.75} />
            <Text style={styles.farmText}>
              <Text style={styles.strong}>Lavra em {farm.municipio}</Text> ·{" "}
              {formatDecimal(farm.areaHa)} ha · {cropName(farm.crop)}
              {farm.referencePoint
                ? `\nEstação de referência: ${farm.referencePoint}`
                : ""}
            </Text>
            <Pressable
              accessibilityRole="link"
              accessibilityLabel="Mudar de lavra"
              hitSlop={12}
              onPress={() => router.push("/inicio/lavras")}
            >
              <Text style={styles.link}>Mudar</Text>
            </Pressable>
          </Card>
        ) : (
          <Skeleton height={52} />
        )}

        {product.error ? <ApiErrorAlert error={product.error} /> : null}
        {p?.alternatives && p.alternatives.length > 1 ? (
          <View
            style={styles.epochs}
            accessibilityRole="radiogroup"
            accessibilityLabel="Que época quer proteger?"
          >
            <Text style={styles.epochTitle}>Que época quer proteger?</Text>
            {p.alternatives.map((a) => {
              const on = a.id === p.id;
              return (
                <Pressable
                  key={a.id}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  onPress={() => setProductId(a.id)}
                  style={[styles.epoch, on ? styles.epochOn : null]}
                >
                  <Text style={styles.strongText}>{a.name}</Text>
                  {a.windowLabel ? (
                    <Text style={styles.small}>{a.windowLabel}</Text>
                  ) : null}
                  {a.sellable !== false && a.subscriptionOpen === false ? (
                    <Text style={styles.small}>Adesão fechada agora</Text>
                  ) : null}
                  {a.sellable === false ? (
                    <Text style={[styles.small, styles.strongText]}>{NOT_SOLD_HERE}</Text>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        ) : null}
        {subscriptionClosed && subscription ? (
          <Alert tone="warn" title="Ainda não pode aderir">
            {`${subscription.message} Pode ver já quanto custa e quanto pode receber.`}
          </Alert>
        ) : null}
        {blockedText ? (
          <Alert tone="info" title={blockedText.title ?? undefined}>
            {`${blockedText.body} ${blockedText.next}`}
          </Alert>
        ) : (
        <>
        {p ? (
          <CapitalSelector
            options={p.capitalOptions}
            value={chosen}
            onChange={setCapital}
          />
        ) : (
          <Skeleton height={110} />
        )}

        <Card style={styles.section} accessibilityLabel="Prémio">
          <Text style={styles.caps}>O que paga</Text>
          {farmerNow !== undefined ? (
            <>
              <View style={styles.bigRow}>
                <Text style={styles.big}>
                  {formatKzNumber(farmerNow)}
                </Text>
                <Text style={styles.bigUnit}>Kz</Text>
                <Text style={styles.once}>uma vez</Text>
              </View>
              <Text style={styles.splitText}>
                O patrocinador paga o resto. Não há mais nada a pagar.
              </Text>
            </>
          ) : quote.error ? (
            <ApiErrorAlert error={quote.error} />
          ) : (
            <Skeleton height={90} />
          )}
        </Card>

        {q?.explanation ? (
          <PlainExplanation explanation={q.explanation} />
        ) : null}

        <Card style={styles.section} accessibilityLabel="Quanto pode receber">
          <Text style={styles.caps}>Quanto pode receber</Text>
          {p ? (
            <Text style={styles.text}>
              Conta a chuva de{" "}
              <Text style={styles.strong}>
                {formatDayMonthLong(p.windowStart)} a{" "}
                {formatDayMonthLong(p.windowEnd)}
              </Text>
              {q?.referencePoint ? ` na estação ${q.referencePoint}` : ""}.
              {q?.normalMm
                ? ` Num ano normal chovem ${Math.round(q.normalMm)} mm.`
                : ""}
            </Text>
          ) : null}
          {p && shown && chosen ? (
            <PayoutSimulator
              key={`${p.id}:${shown.triggerMm}`}
              product={p}
              capital={chosen}
              table={previewTable(shown.table, shown.capital, chosen)}
              triggerMm={shown.triggerMm}
              exitMm={shown.exitMm}
            />
          ) : (
            <Skeleton height={220} />
          )}
        </Card>

        {preview && shown && p ? (
          <FormulaCard
            preview={preview}
            table={shown.table}
            baseCapital={shown.capital}
            direction={p.direction}
            normalMm={shown.normalMm}
            station={shown.referencePoint}
            seriesYears={shown.breakdown?.seriesYears}
          />
        ) : null}

        </>
        )}
        <Alert
          tone="warn"
          title="Atenção:"
          icon={
            <TriangleAlert
              size={20}
              color={colors.warningFg}
              strokeWidth={1.75}
            />
          }
        >
          o seguro olha para a chuva da estação da zona, não para a sua lavra. A chuva na sua lavra pode ser diferente. Se isso acontecer, pode reclamar e o caso é analisado.
        </Alert>
        {q && p ? (
          <SeeMore>
            <SeeMoreRow
              k="Você paga"
              v={`${formatKzApp(q.premium.farmer)} (${Math.round((q.premium.farmer / q.premium.total) * 100)}%)`}
            />
            <SeeMoreRow
              k="Patrocinador paga"
              v={`${formatKzApp(q.premium.sponsor)} (${Math.round((q.premium.sponsor / q.premium.total) * 100)}%)`}
            />
            <SeeMoreRow
              k="Prémio total"
              v={`${formatKzApp(q.premium.total)} (${formatPct((q.premium.total / q.capital) * 100)}% do capital)`}
            />
            {q.breakdown ? (
              <>
                <SeeMoreRow
                  k="Perda média por ano"
                  v={`${formatPct(q.breakdown.expectedLossPct)}% do capital`}
                />
                <SeeMoreRow k="Prémio puro" v={formatKzApp(q.breakdown.pure)} />
                {q.breakdown.risk !== undefined ? (
                  <SeeMoreRow
                    k="Com margem para anos maus"
                    v={formatKzApp(q.breakdown.risk)}
                  />
                ) : null}
                {q.breakdown.expensesPct !== undefined ? (
                  <SeeMoreRow
                    k="Custos da seguradora"
                    v={`${formatPct(q.breakdown.expensesPct)}%`}
                  />
                ) : null}
                <SeeMoreRow
                  k="Taxa"
                  v={`${formatPct(q.breakdown.commercialRatePct)}%`}
                />
              </>
            ) : null}
            <SeeMoreRow
              k="Simulação válida até"
              v={formatDateWat(q.validUntil)}
            />
            <Text style={styles.caps}>Nos anos passados</Text>
            {(q ?? p).history.totalYears > 0 ? (
              <HistoryGrid
                history={(q ?? p).history}
                source={p.primarySource}
              />
            ) : null}
          </SeeMore>
        ) : null}
      </ScrollView>

      <View
        style={[
          styles.footer,
          gutter ? { paddingHorizontal: 20 + gutter } : null,
        ]}
      >
        {protectedFarm ? (
          <View style={styles.footerRow}>
            <Button
              variant="secondary"
              label="Ver a apólice"
              onPress={() =>
                router.navigate({
                  pathname: "/apolice",
                  params: { policyId: protectedFarm.id },
                })
              }
            />
            <Button
              label="Registar outra lavra"
              onPress={() =>
                router.push({ pathname: "/lavra", params: { from: "inicio" } })
              }
            />
          </View>
        ) : blockedText ? (
          <Button
            label={blockedText.action}
            // «inicio»: ao gravar, a lavra nova abre a simulação com o farmId dela (com «simular» voltava à lavra antiga).
            onPress={() =>
              router.push({ pathname: "/lavra", params: { from: "inicio" } })
            }
          />
        ) : (
          <Button
            label={q && subscriptionClosed ? "Adesão fechada" : "Continuar para aderir"}
            disabled={!q || subscriptionClosed}
            loading={quote.isPending}
            loadingLabel="A calcular…"
            onPress={() =>
              q &&
              router.push({
                pathname: "/inicio/adesao/[quoteId]",
                params: { quoteId: q.id },
              })
            }
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  body: { padding: 16, gap: 14, paddingBottom: 28 },
  footerRow: { gap: 10 },
  farm: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  farmText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.text,
  },
  link: { fontFamily: fonts.bodySemibold, fontSize: 15, color: colors.info },
  strong: { fontFamily: fonts.bodyBold },
  section: { padding: 16, gap: 10 },
  caps: {
    fontFamily: fonts.bodySemibold,
    fontSize: 12,
    letterSpacing: 0.72,
    textTransform: "uppercase",
    color: colors.text2,
  },
  bigRow: { flexDirection: "row", alignItems: "baseline", gap: 8 },
  big: {
    fontFamily: fonts.displayBold,
    fontSize: 30,
    color: colors.primary,
    fontVariant: ["tabular-nums"],
  },
  bigUnit: {
    fontFamily: fonts.bodySemibold,
    fontSize: 16,
    color: colors.primary,
  },
  once: { fontFamily: fonts.body, fontSize: 14, color: colors.text2 },
  bar: {
    height: 10,
    borderRadius: 999,
    backgroundColor: colors.primaryTint,
    overflow: "hidden",
  },
  barFill: { height: 10, backgroundColor: colors.primary },
  split: {
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 6,
  },
  splitText: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.text,
    fontVariant: ["tabular-nums"],
  },
  small: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.text2,
    fontVariant: ["tabular-nums"],
  },
  text: {
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 23,
    color: colors.text,
  },
  epochs: { gap: 8 },
  epochTitle: {
    fontFamily: fonts.displayBold,
    fontSize: 18,
    color: colors.text,
  },
  epoch: {
    minHeight: 56,
    justifyContent: "center",
    gap: 2,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  epochOn: {
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: colors.primaryTint,
  },
  strongText: {
    fontFamily: fonts.bodySemibold,
    fontSize: 16,
    color: colors.text,
  },
  footer: {
    paddingTop: 12,
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
