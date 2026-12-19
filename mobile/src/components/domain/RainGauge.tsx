import { useEffect, useState } from "react";
import { Animated, Easing, View } from "react-native";
import Svg, { Defs, Line, Pattern, Rect, Text as SvgText, ClipPath, G } from "react-native-svg";
import { colors, fonts, useReducedMotion } from "@/theme";

/**
 * Pluviómetro (decisão 145): tubo vertical com régua, a chuva medida a azul, a chuva normal até hoje
 * às riscas e o limite marcado a terra. É um indicador, não uma decisão (regra 3): não diz quanto vai receber.
 * Valores sempre da API (`RainIndex`). A escala vai até um pouco acima do maior valor a mostrar.
 */
export function RainGauge({
  mm,
  normalMm,
  triggerMm,
  exitMm,
  dimmed = false,
  height = 220,
}: {
  mm: number;
  normalMm: number;
  triggerMm: number;
  exitMm?: number;
  dimmed?: boolean;
  height?: number;
}) {
  const reduced = useReducedMotion();
  const W = 112;
  const tubeW = 64;
  const tubeX = 0;
  const top = 8;
  const H = height;
  const tubeH = H - top - 8;
  const max = Math.ceil((Math.max(mm, normalMm, triggerMm, exitMm ?? 0) * 1.12) / 50) * 50 || 50;
  const y = (v: number) => top + tubeH - (Math.max(0, Math.min(v, max)) / max) * tubeH;
  const fillH = (Math.max(0, Math.min(mm, max)) / max) * tubeH;

  const [rise] = useState(() => new Animated.Value(reduced ? 1 : 0));
  useEffect(() => {
    if (reduced) return;
    Animated.timing(rise, { toValue: 1, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [rise, reduced]);

  const ticks: number[] = [];
  for (let v = 0; v <= max; v += 50) ticks.push(v);

  return (
    <View style={{ width: W, height: H }} importantForAccessibility="no-hide-descendants">
      <Svg width={W} height={H}>
        <Defs>
          <Pattern id="riscas" patternUnits="userSpaceOnUse" width={6} height={6} patternTransform="rotate(45)">
            <Rect width={6} height={6} fill="transparent" />
            <Line x1={0} y1={0} x2={0} y2={6} stroke={colors.primary} strokeOpacity={0.28} strokeWidth={2.5} />
          </Pattern>
          <ClipPath id="tubo">
            <Rect x={tubeX} y={top} width={tubeW} height={tubeH} rx={tubeW / 2} />
          </ClipPath>
        </Defs>
        {/* tubo */}
        <Rect x={tubeX} y={top} width={tubeW} height={tubeH} rx={tubeW / 2} fill={colors.primary} fillOpacity={0.1} />
        <G clipPath="url(#tubo)">
          {/* normal até hoje, às riscas */}
          <Rect x={tubeX} y={y(normalMm)} width={tubeW} height={top + tubeH - y(normalMm)} fill="url(#riscas)" />
        </G>
        {/* régua: marca a cada 50 mm, mais longa a cada 100 mm */}
        {ticks.map((v) => (
          <Line
            key={v}
            x1={tubeW + 4}
            x2={tubeW + 4 + (v % 100 === 0 ? 14 : 8)}
            y1={y(v)}
            y2={y(v)}
            stroke={colors.primary}
            strokeOpacity={0.45}
            strokeWidth={1.5}
            strokeLinecap="round"
          />
        ))}
      </Svg>
      {/* chuva medida: sobe ao abrir (transform, nunca altura) */}
      <View
        pointerEvents="none"
        style={{ position: "absolute", left: tubeX, top, width: tubeW, height: tubeH, borderRadius: tubeW / 2, overflow: "hidden" }}
      >
        <Animated.View
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: fillH,
            backgroundColor: colors.chartRain,
            opacity: dimmed ? 0.5 : 1,
            transform: [{ translateY: rise.interpolate({ inputRange: [0, 1], outputRange: [fillH, 0] }) }],
          }}
        />
      </View>
      {/* limite e saída por cima da chuva, para se verem sempre */}
      <Svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }} pointerEvents="none">
        {/* saída (paga o máximo), tracejado */}
        {exitMm != null && exitMm > 0 ? (
          <>
            <Line x1={tubeX} x2={tubeW + 18} y1={y(exitMm)} y2={y(exitMm)} stroke={colors.primary} strokeWidth={2} strokeDasharray="4 4" />
            <SvgText x={tubeW + 22} y={y(exitMm) + 4} fill={colors.text2} fontSize={12} fontFamily={fonts.bodySemibold}>
              {Math.round(exitMm)}
            </SvgText>
          </>
        ) : null}
        {/* limite, a terra */}
        <Line x1={tubeX - 2} x2={tubeW + 18} y1={y(triggerMm)} y2={y(triggerMm)} stroke={colors.error} strokeWidth={3} strokeLinecap="round" />
        <SvgText x={tubeW + 22} y={y(triggerMm) + 5} fill={colors.error} fontSize={14} fontFamily={fonts.bodyBold}>
          {Math.round(triggerMm)}
        </SvgText>
      </Svg>
    </View>
  );
}
