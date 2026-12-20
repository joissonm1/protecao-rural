import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Line, Polyline, Rect, Text as SvgText } from "react-native-svg";
import type { RainIndex } from "@shared/types";
import { colors, fonts } from "@/theme";

/**
 * C6: chuva acumulada por década (barras) vs normal acumulada (tracejado) vs limites T e E
 * (tracejados com etiqueta escrita). Décadas ainda sem dados ficam a cinzento.
 */
/** Acumulados por década (chuva medida e normal). Décadas sem dados: `cum` null. */
function cumulative(index: RainIndex) {
  let acc = 0;
  let accN = 0;
  return index.dekads.map((d) => {
    accN += d.normalMm;
    if (d.rainMm !== null) acc += d.rainMm;
    return { ...d, cum: d.rainMm === null ? null : acc, cumNormal: accN };
  });
}

export function RainChart({ index }: { index: RainIndex }) {
  const [width, setWidth] = useState(0);
  const H = 240;
  const left = 30;
  const top = 12;
  const bottom = 26;
  const plotH = H - top - bottom;

  const pts = cumulative(index);
  const acc = pts.reduce((m, p) => Math.max(m, p.cum ?? 0), 0);
  const accN = pts.at(-1)?.cumNormal ?? 0;
  const yMax = Math.ceil(Math.max(index.triggerMm * 1.1, accN, acc) / 100) * 100;
  const y = (v: number) => top + plotH - (v / yMax) * plotH;
  const n = pts.length || 1;
  const step = width > left ? (width - left) / n : 0;
  const barW = Math.max(4, step * 0.7);
  const months: { label: string; x: number }[] = [];
  pts.forEach((p, i) => {
    const m = p.label.split(" ").at(-1) ?? p.label;
    const last = months.at(-1);
    if (!last || last.label !== m) months.push({ label: m, x: left + step * i });
  });
  const ticks = Array.from({ length: Math.floor(yMax / 100) + 1 }, (_, i) => i * 100);

  return (
    <View>
      <View
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        accessible
        accessibilityRole="image"
        accessibilityLabel={`Chuva acumulada por década: ${Math.round(index.accumulatedMm)} mm, normal até hoje ${Math.round(index.normalToDateMm)} mm. Limite ${index.triggerMm} mm, pagamento total abaixo de ${index.exitMm} mm.`}
      >
        {width > 0 ? (
          <Svg width={width} height={H}>
            {ticks.map((t) => (
              <Line key={t} x1={left} x2={width} y1={y(t)} y2={y(t)} stroke={colors.borderSubtle} />
            ))}
            {ticks.map((t) => (
              <SvgText key={`l${t}`} x={0} y={y(t) + 4} fontSize={10} fill={colors.text2} fontFamily={fonts.body}>
                {t}
              </SvgText>
            ))}
            {pts.map((p, i) =>
              p.cum === null ? (
                <Rect key={p.start} x={left + step * i + (step - barW) / 2} y={y(0) - 4} width={barW} height={4} rx={2} fill={colors.border} />
              ) : (
                <Rect
                  key={p.start}
                  x={left + step * i + (step - barW) / 2}
                  y={y(p.cum)}
                  width={barW}
                  height={Math.max(1, y(0) - y(p.cum))}
                  rx={3}
                  fill={colors.chartRain}
                />
              ),
            )}
            <Polyline
              points={pts.map((p, i) => `${left + step * i + step / 2},${y(p.cumNormal)}`).join(" ")}
              fill="none"
              stroke={colors.text2}
              strokeWidth={2}
              strokeDasharray="5 4"
            />
            <Line x1={left} x2={width} y1={y(index.triggerMm)} y2={y(index.triggerMm)} stroke={colors.warning} strokeWidth={2} strokeDasharray="6 4" />
            <SvgText x={width - 4} y={y(index.triggerMm) - 6} textAnchor="end" fontSize={11} fontWeight="600" fill={colors.warning} fontFamily={fonts.bodySemibold}>
              {`Limite ${Math.round(index.triggerMm)} mm`}
            </SvgText>
            <Line x1={left} x2={width} y1={y(index.exitMm)} y2={y(index.exitMm)} stroke={colors.error} strokeWidth={2} strokeDasharray="2 4" />
            <SvgText x={width - 4} y={y(index.exitMm) - 6} textAnchor="end" fontSize={11} fontWeight="600" fill={colors.error} fontFamily={fonts.bodySemibold}>
              {`${index.exitMm} mm · paga tudo`}
            </SvgText>
            <Line x1={left} x2={width} y1={y(0)} y2={y(0)} stroke={colors.text3} />
            {months.map((m) => (
              <SvgText key={m.label} x={m.x + step * 1.5} y={H - 6} fontSize={11} fill={colors.text2} textAnchor="middle" fontFamily={fonts.body}>
                {m.label}
              </SvgText>
            ))}
          </Svg>
        ) : (
          <View style={{ height: H }} />
        )}
      </View>
      <View style={styles.legend}>
        <View style={styles.item}>
          <View style={styles.swatch} />
          <Text style={styles.legendText}>Chuva medida</Text>
        </View>
        <View style={styles.item}>
          <View style={styles.dash} />
          <Text style={styles.legendText}>Normal</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  legend: { flexDirection: "row", gap: 16, paddingTop: 8, paddingHorizontal: 4 },
  item: { flexDirection: "row", alignItems: "center", gap: 6 },
  swatch: { width: 12, height: 12, borderRadius: 3, backgroundColor: colors.chartRain },
  dash: { width: 16, borderTopWidth: 2, borderStyle: "dashed", borderColor: colors.text2 },
  legendText: { fontFamily: fonts.body, fontSize: 13, color: colors.text2 },
});
