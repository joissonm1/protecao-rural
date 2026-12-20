import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { PayoutRow, ProductDirection } from "@shared/types";
import { payoutAt, type PremiumPreview } from "@shared/lib/sim/preview";
import { CloudRain, Minus, Plus } from "@/components/icons";
import { Card } from "@/components/ui";
import { colors, fonts, radius } from "@/theme";
import { formatKzApp } from "@/lib/money";

const pct = (v: number, d = 2) => `${v.toFixed(d).replace(".", ",")}%`;

function Step({ n, title, words, formula, result }: { n: number; title: string; words: string; formula: string; result: string }) {
  return (
    <View style={styles.step} accessible accessibilityLabel={`${title}. ${words} ${formula} igual a ${result}`}>
      <View style={styles.num}>
        <Text style={styles.numText}>{n}</Text>
      </View>
      <View style={styles.stepBody}>
        <Text style={styles.stepTitle}>{title}</Text>
        <Text style={styles.words}>{words}</Text>
        <Text style={styles.formula}>{formula}</Text>
        <Text style={styles.result}>{result}</Text>
      </View>
    </View>
  );
}

/**
 * C3 · «Como se faz a conta» na app (decisão 201): o prémio passo a passo e «E se chover…», com os números do
 * agricultor e a fórmula da API (módulo partilhado `src/lib/sim/preview.ts`). Muda logo que o capital muda.
 */
export function FormulaCard({
  preview: p,
  table,
  baseCapital,
  direction,
  normalMm,
  station,
  seriesYears,
}: {
  preview: PremiumPreview;
  table: PayoutRow[];
  baseCapital: number;
  direction: ProductDirection;
  normalMm?: number;
  station?: string;
  seriesYears?: number;
}) {
  const dry = direction !== "EXCESSO";
  const T = table[0]?.rainMm ?? 0;
  const top = Math.ceil(Math.max(normalMm ?? 0, T) * 1.3);
  const [rain, setRain] = useState(() => Math.round(normalMm ?? T));
  const hit = payoutAt(table, baseCapital, p.capital, rain, dry);
  const C = formatKzApp(p.capital);
  const move = (d: number) => setRain((r) => Math.min(top, Math.max(0, r + d)));
  const tLabel = (T % 1 ? T.toFixed(1) : String(T)).replace(".", ",");

  return (
    <Card style={styles.card} accessibilityLabel="Como se faz a conta">
      <Text style={styles.title}>Como se faz a conta</Text>
      <Text style={styles.caps}>1. O prémio, para {C}</Text>
      <Step
        n={1}
        title="Quanto o seguro pagou em média"
        words={`Olhámos para ${seriesYears ? `${seriesYears} anos` : "os anos passados"} de chuva${station ? ` na estação ${station}` : ""}. Em média, o seguro teria pago ${pct(p.expectedLossPct)} do capital por ano.`}
        formula={`${C} × ${pct(p.expectedLossPct)}`}
        result={formatKzApp(p.pure)}
      />
      {p.sigmaPct > 0 ? (
        <Step
          n={2}
          title="Margem para os anos maus"
          words={`A chuva muda de ano para ano (variação de ${pct(p.sigmaPct)}). Junta-se uma parte dessa variação para haver dinheiro nos anos de pagamento.`}
          formula={`${C} × (${pct(p.expectedLossPct)} + ${p.lambda.toFixed(2).replace(".", ",")} × ${pct(p.sigmaPct)})`}
          result={formatKzApp(p.risk)}
        />
      ) : null}
      {p.expensesPct > 0 ? (
        <Step
          n={3}
          title="Custos da seguradora"
          words={`Gestão, distribuição e margem somam ${pct(p.expensesPct, 0)} do prémio.`}
          formula={`${formatKzApp(p.risk)} ÷ (1 − ${pct(p.expensesPct, 0)})`}
          result={formatKzApp(p.commercial)}
        />
      ) : null}
      <Step
        n={4}
        title="Quem paga o prémio"
        words={`O patrocinador paga ${pct(p.subsidyPct, 0)} do prémio de ${formatKzApp(p.total)}; o resto é a sua parte.`}
        formula={`${formatKzApp(p.total)} − ${pct(p.subsidyPct, 0)}`}
        result={`${formatKzApp(p.farmer)} você`}
      />

      <View style={styles.rainHead}>
        <CloudRain size={18} color={colors.text2} />
        <Text style={styles.caps}>2. E se chover…?</Text>
      </View>
      <View style={styles.stepper}>
        <Pressable accessibilityRole="button" accessibilityLabel="Menos 25 milímetros" onPress={() => move(-25)} style={styles.btn}>
          <Minus size={22} color={colors.primary} />
        </Pressable>
        <View style={styles.rainBox} accessibilityLiveRegion="polite">
          <Text style={styles.rainMm}>{rain} mm</Text>
          {normalMm ? <Text style={styles.words}>{Math.round((rain / normalMm) * 100)}% de um ano normal</Text> : null}
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Mais 25 milímetros" onPress={() => move(25)} style={styles.btn}>
          <Plus size={22} color={colors.primary} />
        </Pressable>
      </View>
      <View style={styles.answer} accessibilityLiveRegion="polite">
        {hit.payout > 0 ? (
          <>
            <Text style={styles.receive}>Recebe {formatKzApp(hit.payout)}</Text>
            <Text style={styles.formula}>
              {C} × {pct(hit.pct, 0)} = {formatKzApp(hit.payout)}
            </Text>
          </>
        ) : (
          <Text style={styles.none}>Não há pagamento</Text>
        )}
        <Text style={styles.words}>
          {dry
            ? `Paga quando chove menos de ${tLabel} mm. Quanto menos chover, maior a parte do capital.`
            : `Paga quando chove mais de ${tLabel} mm. Quanto mais chover, maior a parte do capital.`}
        </Text>
      </View>
      <Text style={styles.note}>
        A conta final usa a chuva medida no fim da época, pelas regras do contrato.
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: 14 },
  title: { fontFamily: fonts.displayBold, fontSize: 20, color: colors.text },
  caps: { fontFamily: fonts.bodyBold, fontSize: 12, letterSpacing: 0.6, color: colors.text2, textTransform: "uppercase" },
  step: { flexDirection: "row", gap: 10 },
  num: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" },
  numText: { fontFamily: fonts.bodyBold, fontSize: 14, color: "#fff" },
  stepBody: { flex: 1, gap: 2 },
  stepTitle: { fontFamily: fonts.bodySemibold, fontSize: 15, color: colors.text },
  words: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.text2 },
  formula: { fontFamily: fonts.mono, fontSize: 13, color: colors.text2 },
  result: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.text, fontVariant: ["tabular-nums"] },
  rainHead: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 4 },
  stepper: { flexDirection: "row", alignItems: "center", gap: 8 },
  btn: { width: 52, height: 52, borderRadius: radius.sm, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center" },
  rainBox: { flex: 1, alignItems: "center", gap: 2 },
  rainMm: { fontFamily: fonts.bodyBold, fontSize: 22, color: colors.text, fontVariant: ["tabular-nums"] },
  answer: { gap: 4, padding: 14, borderRadius: radius.sm, backgroundColor: colors.surface },
  receive: { fontFamily: fonts.bodyBold, fontSize: 18, color: colors.primary },
  none: { fontFamily: fonts.bodyBold, fontSize: 18, color: colors.text },
  note: { fontFamily: fonts.body, fontSize: 12, color: colors.text2 },
});
