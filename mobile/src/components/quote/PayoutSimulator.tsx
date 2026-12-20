import { StyleSheet, Text, View } from "react-native";
import type { ActiveProduct, Kz, PayoutRow } from "@shared/types";
import { formatKzApp } from "@/lib/money";
import { pctOfNormalText } from "@shared/lib/payout-steps";
import { colors, fonts, radius, TOUCH_MIN } from "@/theme";

/** Nomes simples dos níveis (RN-14). */
const SEVERITY = {
  LEVE: "leve",
  MODERADA: "moderada",
  SEVERA: "severa",
  MAXIMA: "máxima",
} as const;

/** Nome simples de cada caso da tabela (decisão 185). */
function caseName(r: PayoutRow, d: ActiveProduct["direction"]): string {
  if (!r.severity || r.severity === "SEM_EVENTO" || r.payout === 0)
    return "Sem pagamento";
  const level = SEVERITY[r.severity];
  return d === "EXCESSO"
    ? `Chuva a mais: ${level}`
    : d === "SECA"
      ? `Seca ${level}`
      : `Nível ${level}`;
}

/**
 * C3 "Quanto pode receber" (decisões 184 e 185): o agricultor não experimenta chuva; cada linha tem um nome simples e,
 * no fim da época, o motor compara-a com esta tabela da API (degraus do Anexo A.5 ou curva). O que aconteceu nos
 * anos passados aparece no histórico, por baixo; a previsão do modelo, quando a API a mandar, também.
 */
export function PayoutSimulator({
  table,
  product,
}: {
  product?: ActiveProduct;
  capital?: Kz;
  table: PayoutRow[];
  triggerMm?: number;
  exitMm?: number;
}) {
  return (
    <View style={styles.wrap}>
      <View
        accessibilityRole="list"
        accessibilityLabel="Tabela de indemnização"
      >
        <Text style={styles.caption}>Quanto recebe em cada caso</Text>
        <View style={[styles.tr, styles.th]}>
          <Text style={styles.thText}>Se chover</Text>
          <Text style={[styles.thText, styles.right]}>Recebe</Text>
        </View>
        {table.map((r, i) => (
          <View
            key={r.label}
            style={styles.tr}
            accessible
            accessibilityLabel={`Se chover ${r.label}, recebe ${formatKzApp(r.payout)}`}
          >
            <View style={styles.tdCol}>
              {product ? (
                <Text style={[styles.td, styles.strong]}>
                  {caseName(r, product.direction)}
                </Text>
              ) : null}
              <Text style={styles.td}>{r.label}</Text>
              {r.pctOfNormal !== undefined ? (
                <Text style={styles.sev}>{pctOfNormalText(r.pctOfNormal)}</Text>
              ) : null}
              {!product && r.severity && r.severity !== "SEM_EVENTO" ? (
                <Text style={styles.sev}>
                  Severidade {SEVERITY[r.severity]}
                </Text>
              ) : null}
            </View>
            <Text style={[styles.td, styles.right, styles.strong]}>
              {formatKzApp(r.payout)}
            </Text>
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
  note: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 21,
    color: colors.text,
  },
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
  track: {
    flex: 1,
    height: 10,
    borderRadius: 999,
    backgroundColor: colors.primaryTint,
    overflow: "hidden",
  },
  fill: { height: 10, backgroundColor: colors.primary },
  tick: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 3,
    borderRadius: 2,
    backgroundColor: colors.error,
  },
  scale: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: TOUCH_MIN + 10,
  },
  scaleText: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.text2,
    fontVariant: ["tabular-nums"],
  },
  out: {
    gap: 4,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: radius.card,
  },
  outPay: { backgroundColor: colors.primaryDeep },
  outNo: { backgroundColor: colors.primaryTint },
  outValue: {
    fontFamily: fonts.displayBold,
    fontSize: 28,
    fontVariant: ["tabular-nums"],
  },
  outText: { fontFamily: fonts.body, fontSize: 15 },
  caption: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.text2,
    paddingBottom: 6,
  },
  tr: {
    flexDirection: "row",
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  trOn: { backgroundColor: colors.primaryTint },
  th: {
    backgroundColor: colors.surfaceMuted,
    borderBottomColor: colors.border,
  },
  thText: {
    flex: 1,
    fontFamily: fonts.bodySemibold,
    fontSize: 12,
    letterSpacing: 0.5,
    textTransform: "uppercase",
    color: colors.text2,
  },
  td: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.text,
    fontVariant: ["tabular-nums"],
  },
  right: { textAlign: "right" },
  strong: { fontFamily: fonts.bodySemibold },
});
