import { StyleSheet, Text, View } from "react-native";
import type { RainOutlook } from "@shared/types";
import { CloudRain } from "@/components/icons";
import { Badge, SeeMore, SeeMoreRow } from "@/components/ui";
import { formatKzApp } from "@/lib/money";
import { colors, fonts } from "@/theme";

const MONTHS = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
];
const mm = (v: number) =>
  `${String(Math.round(v * 10) / 10).replace(".", ",")} mm`;
const ddmm = (iso: string) =>
  iso ? iso.slice(0, 10).split("-").reverse().join("/") : "";

/**
 * Previsão até ao fim da época (RN-85, decisão 175), no Início da app. Só informa: o pagamento sai sempre da chuva
 * medida no fim da época. Etiqueta «Previsão», a frase e o aviso da API sempre à vista; a barra, os meses e as
 * contas ficam em «Ver mais detalhes» (decisão 183).
 */
export function RainOutlookCard({ o }: { o: RainOutlook }) {
  const top = Math.max(o.projectedMm, o.normalMm, o.triggerMm, 1) * 1.08;
  const at = (v: number) => `${Math.min(100, (v / top) * 100)}%` as const;
  const months = o.months.filter((m) => m.daysRemaining > 0);
  const maxMonth = Math.max(...months.map((m) => m.expectedMm), 1);
  return (
    <View style={styles.card} accessibilityLabel="Previsão até ao fim da época">
      <View style={styles.head}>
        <Text style={styles.title}>Até ao fim da época</Text>
        <View style={styles.tags}>
          <Badge label="Previsão" tone="info" icon={CloudRain} />
          {o.clock === "SIMULADO" ? (
            <Badge label="Relógio simulado" tone="warn" />
          ) : null}
        </View>
      </View>
      <Text style={styles.body}>{o.summary}</Text>
      <Text style={styles.small}>{o.disclaimer}</Text>
      <SeeMore>
        {o.status !== "ANTES_DA_JANELA" ? (
          <View
            accessible
            accessibilityRole="image"
            accessibilityLabel={`Chuva medida ${mm(o.observedMm)}; esperada até ao fim ${mm(o.expectedRemainingMm)}; limite ${mm(o.triggerMm)}; normal ${mm(o.normalMm)}.`}
          >
            <View style={styles.bar}>
              <View style={[styles.fill, { width: at(o.observedMm) }]} />
              <View
                style={[
                  styles.fillSoft,
                  {
                    left: at(o.observedMm),
                    width: at(Math.max(0, o.projectedMm - o.observedMm)),
                  },
                ]}
              />
              <View style={[styles.limit, { left: at(o.triggerMm) }]} />
              <View style={[styles.normal, { left: at(o.normalMm) }]} />
            </View>
            <View style={styles.legend}>
              <Text style={styles.small}>
                <Text style={{ color: colors.chartRain }}>■</Text> Medida{" "}
                {mm(o.observedMm)}
              </Text>
              <Text style={styles.small}>
                <Text style={{ color: `${colors.chartRain}66` }}>■</Text>{" "}
                Esperada {mm(o.expectedRemainingMm)}
              </Text>
              <Text style={[styles.small, { color: colors.error }]}>
                | Limite {mm(o.triggerMm)}
              </Text>
            </View>
          </View>
        ) : null}
        {months.length ? (
          <View
            style={styles.months}
            accessible
            accessibilityLabel={`Chuva esperada: ${months.map((m) => `${MONTHS[Number(m.month.slice(5, 7)) - 1]} ${mm(m.expectedMm)}`).join("; ")}`}
          >
            {months.map((m) => (
              <View key={m.month} style={styles.month}>
                <Text style={styles.tiny}>{Math.round(m.expectedMm)}</Text>
                <View
                  style={[
                    styles.monthBar,
                    { height: Math.max(4, (m.expectedMm / maxMonth) * 48) },
                  ]}
                />
                <Text style={styles.tiny}>
                  {MONTHS[Number(m.month.slice(5, 7)) - 1]}
                </Text>
              </View>
            ))}
          </View>
        ) : null}
        <SeeMoreRow k="Chuva medida até hoje" v={mm(o.observedMm)} />
        <SeeMoreRow
          k="Chuva esperada até ao fim"
          v={mm(o.expectedRemainingMm)}
        />
        <SeeMoreRow
          k="Total previsto"
          v={`${mm(o.projectedMm)} (${String(o.projectedIndexPct).replace(".", ",")}% da normal)`}
        />
        <SeeMoreRow k="Limite" v={mm(o.triggerMm)} />
        <SeeMoreRow
          k="Se a previsão se confirmar"
          v={formatKzApp(o.projectedKz)}
        />
        <Text style={styles.small}>
          Contas feitas a {ddmm(o.asOfDate)}. A chuva esperada é a de um ano
          típico{o.source.station ? ` na estação ${o.source.station}` : ""}: não
          adivinha se este ano vai ser seco ou chuvoso.
        </Text>
      </SeeMore>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 12,
    padding: 18,
    borderRadius: 24,
    backgroundColor: colors.surfaceMuted,
  },
  head: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  tags: { flexDirection: "row", gap: 6 },
  title: { fontFamily: fonts.displayBold, fontSize: 18, color: colors.text },
  body: {
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 23,
    color: colors.text,
  },
  small: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 18,
    color: colors.text2,
    fontVariant: ["tabular-nums"],
  },
  tiny: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.text2,
    fontVariant: ["tabular-nums"],
  },
  bar: {
    height: 16,
    borderRadius: 999,
    backgroundColor: colors.border,
    overflow: "hidden",
  },
  fill: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.chartRain,
  },
  fillSoft: {
    position: "absolute",
    top: 0,
    bottom: 0,
    backgroundColor: `${colors.chartRain}59`,
  },
  limit: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 3,
    backgroundColor: colors.error,
  },
  normal: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: colors.text2,
  },
  legend: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 6 },
  months: { flexDirection: "row", alignItems: "flex-end", gap: 8 },
  month: { flex: 1, alignItems: "center", gap: 3 },
  monthBar: {
    width: "70%",
    maxWidth: 36,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
    backgroundColor: `${colors.chartRain}99`,
  },
});
