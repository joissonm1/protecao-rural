import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Minus, Plus } from "@/components/icons";
import type { ActiveProduct, Kz, PayoutRow } from "@shared/types";
import { payoutKz, payoutPct } from "@shared/components/domain/payout";
import { formatKzApp } from "@/lib/money";
import { moreLess, previewMax, previewNoPay } from "@shared/lib/copy/direction";
import { isStepTable, pctOfNormalText, stepRowIndex } from "@shared/lib/payout-steps";
import { colors, fonts, radius, TOUCH_MIN } from "@/theme";

/** Nomes simples dos níveis (RN-14). */
const SEVERITY = { LEVE: "leve", MODERADA: "moderada", SEVERA: "severa", MAXIMA: "máxima" } as const;

const STEP = 10;

/** Linha da tabela que corresponde à chuva escolhida (destacada). */
function rowFor(rows: PayoutRow[], rain: number, T: number, E: number): number {
  if (rain >= T) return 0;
  if (rain <= E) return rows.length - 1;
  let best = 0;
  rows.forEach((r, i) => {
    if (Math.abs(r.rainMm - rain) < Math.abs(rows[best].rainMm - rain)) best = i;
  });
  return best;
}

/**
 * C3 "Quanto pode receber": experimentar uma chuva (botões − / + em vez de régua deslizante, mais fáceis
 * de acertar com o dedo) → valor da tabela da API. Com degraus do Anexo A.5 (decisão 174), o valor sai da linha da
 * tabela, com a regra do motor; sem degraus, da curva partilhada (payout.ts). T e E são os da simulação (estação da
 * lavra), porque com limites em % da normal o produto não os sabe antes de haver lavra.
 */
export function PayoutSimulator({
  product,
  capital,
  table,
  triggerMm,
  exitMm,
}: {
  product: ActiveProduct;
  capital: Kz;
  table: PayoutRow[];
  triggerMm?: number;
  exitMm?: number;
}) {
  const T = triggerMm || product.triggerMm;
  const E = exitMm || product.exitMm;
  const MIN = Math.max(0, Math.floor((Math.min(T, E) * 0.55) / STEP) * STEP);
  const MAX = Math.ceil((Math.max(T, E) * 1.45) / STEP) * STEP;
  const [rain, setRain] = useState(() => Math.round((T + E) / 2 / STEP) * STEP);
  const d = product.direction;
  const steps = isStepTable(table);
  const stepIdx = steps ? stepRowIndex(table, rain, d === "EXCESSO") : -1;
  const pay = steps ? table[stepIdx]?.payout ?? 0 : payoutKz(capital, rain, T, E, product.curve, product.curveSteps);
  const full = steps ? stepIdx === table.length - 1 : payoutPct(rain, T, E, product.curve, product.curveSteps) >= 1;
  const text = pay === 0 ? previewNoPay(d) : full ? previewMax(d) : moreLess(d);
  const highlight = steps ? stepIdx : rowFor(table, rain, T, E);
  const fmt = (mm: number) => (Number.isInteger(mm) ? String(mm) : mm.toFixed(1).replace(".", ","));
  const set = (v: number) => setRain(Math.min(MAX, Math.max(MIN, v)));

  return (
    <View style={styles.wrap}>
      <View style={styles.labelRow}>
        <Text style={styles.fl}>Experimente: se chover</Text>
        <Text style={[styles.fl, styles.rain]}>{rain} mm</Text>
      </View>
      <View
        style={styles.stepper}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="Chuva a experimentar"
        accessibilityValue={{ min: MIN, max: MAX, now: rain, text: `${rain} mm` }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(e) => set(rain + (e.nativeEvent.actionName === "increment" ? STEP : -STEP))}
      >
        <Pressable accessibilityRole="button" accessibilityLabel={`Menos ${STEP} mm`} onPress={() => set(rain - STEP)} style={({ pressed }) => [styles.stepBtn, pressed && styles.pressed]}>
          <Minus size={22} color={colors.primary} />
        </Pressable>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${((rain - MIN) / (MAX - MIN)) * 100}%` }]} />
          <View style={[styles.tick, { left: `${((T - MIN) / (MAX - MIN)) * 100}%` }]} />
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={`Mais ${STEP} mm`} onPress={() => set(rain + STEP)} style={({ pressed }) => [styles.stepBtn, pressed && styles.pressed]}>
          <Plus size={22} color={colors.primary} />
        </Pressable>
      </View>
      <View style={styles.scale}>
        <Text style={styles.scaleText}>{MIN} mm</Text>
        <Text style={[styles.scaleText, { color: colors.error, fontFamily: fonts.bodyBold }]}>Limite {fmt(T)} mm</Text>
        <Text style={styles.scaleText}>{MAX} mm</Text>
      </View>

      <View style={[styles.out, pay > 0 ? styles.outPay : styles.outNo]} accessibilityLiveRegion="polite">
        <Text style={[styles.outValue, { color: pay > 0 ? colors.surface : colors.primaryDeep }]}>{formatKzApp(pay)}</Text>
        <Text style={[styles.outText, { color: pay > 0 ? colors.surface : colors.primaryDeep }]}>{text}</Text>
      </View>

      <View accessibilityRole="list" accessibilityLabel="Tabela de indemnização">
        <Text style={styles.caption}>Tabela de indemnização</Text>
        <View style={[styles.tr, styles.th]}>
          <Text style={styles.thText}>Se chover</Text>
          <Text style={[styles.thText, styles.right]}>Recebe</Text>
        </View>
        {table.map((r, i) => (
          <View key={r.label} style={[styles.tr, i === highlight && styles.trOn]} accessible accessibilityLabel={`Se chover ${r.label}, recebe ${formatKzApp(r.payout)}`}>
            <View style={styles.tdCol}>
              <Text style={styles.td}>{r.label}</Text>
              {r.pctOfNormal !== undefined ? <Text style={styles.sev}>{pctOfNormalText(r.pctOfNormal)}</Text> : null}
              {r.severity && r.severity !== "SEM_EVENTO" ? <Text style={styles.sev}>Severidade {SEVERITY[r.severity]}</Text> : null}
            </View>
            <Text style={[styles.td, styles.right, styles.strong]}>{formatKzApp(r.payout)}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
  tdCol: { flex: 1 },
  sev: { fontFamily: fonts.body, fontSize: 12, color: colors.text2 },
  labelRow: { flexDirection: "row", justifyContent: "space-between" },
  fl: { fontFamily: fonts.bodySemibold, fontSize: 15, color: colors.text },
  rain: { color: colors.chartRain, fontVariant: ["tabular-nums"] },
  stepper: { flexDirection: "row", alignItems: "center", gap: 10 },
  stepBtn: {
    width: TOUCH_MIN,
    height: TOUCH_MIN,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
  },
  pressed: { backgroundColor: colors.primaryTint },
  track: { flex: 1, height: 10, borderRadius: 999, backgroundColor: colors.primaryTint, overflow: "hidden" },
  fill: { height: 10, backgroundColor: colors.primary },
  tick: { position: "absolute", top: 0, bottom: 0, width: 3, borderRadius: 2, backgroundColor: colors.error },
  scale: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: TOUCH_MIN + 10 },
  scaleText: { fontFamily: fonts.body, fontSize: 12, color: colors.text2, fontVariant: ["tabular-nums"] },
  out: { gap: 4, paddingVertical: 14, paddingHorizontal: 16, borderRadius: radius.card },
  outPay: { backgroundColor: colors.primaryDeep },
  outNo: { backgroundColor: colors.primaryTint },
  outValue: { fontFamily: fonts.displayBold, fontSize: 28, fontVariant: ["tabular-nums"] },
  outText: { fontFamily: fonts.body, fontSize: 15 },
  caption: { fontFamily: fonts.body, fontSize: 13, color: colors.text2, paddingBottom: 6 },
  tr: { flexDirection: "row", paddingVertical: 10, paddingHorizontal: 10, borderBottomWidth: 1, borderBottomColor: colors.borderSubtle },
  trOn: { backgroundColor: colors.primaryTint },
  th: { backgroundColor: colors.surfaceMuted, borderBottomColor: colors.border },
  thText: { flex: 1, fontFamily: fonts.bodySemibold, fontSize: 12, letterSpacing: 0.5, textTransform: "uppercase", color: colors.text2 },
  td: { flex: 1, fontFamily: fonts.body, fontSize: 15, color: colors.text, fontVariant: ["tabular-nums"] },
  right: { textAlign: "right" },
  strong: { fontFamily: fonts.bodySemibold },
});
