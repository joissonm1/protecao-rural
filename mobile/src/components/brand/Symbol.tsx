import Svg, { Circle, Path, Rect } from "react-native-svg";
import { colors } from "@/theme";

/**
 * Símbolo da Protecção Rural (decisões 141 e 147): uma gota de chuva com uma espiga de massango dentro.
 * A espiga é a do massango (cilíndrica, com o grão em pontos), não a do trigo; o caule curva-se e tem uma folha.
 * `onDark`: gota em ouro do grão, espiga em verde (sobre fundos verdes).
 * `onLight`: gota em verde massango, espiga em ouro (sobre areia).
 */
type Props = { size?: number; tone?: "onDark" | "onLight" };

/** Grãos da espiga (centros), em fiadas alternadas. */
const GRAINS: [number, number][] = [[28.8, 16.6], [32, 16.6], [35.2, 16.6], [30.4, 19.35], [33.6, 19.35], [28.8, 22.1], [32, 22.1], [35.2, 22.1], [30.4, 24.85], [33.6, 24.85], [28.8, 27.6], [32, 27.6], [35.2, 27.6], [30.4, 30.35], [33.6, 30.35], [28.8, 33.1], [32, 33.1], [35.2, 33.1]];

export function Symbol({ size = 48, tone = "onDark" }: Props) {
  const drop = tone === "onDark" ? colors.accent : colors.primary;
  const ink = tone === "onDark" ? colors.primary : colors.accent;
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Path d="M32 4C32 4 12 27 12 41a20 20 0 0 0 40 0C52 27 32 4 32 4Z" fill={drop} />
      <Path d="M32 38c0 6-1 11-3.5 16" stroke={ink} strokeWidth={2.6} fill="none" strokeLinecap="round" />
      <Path d="M30.6 47c-4.5-.4-8.2-2.6-10.1-6.4 4.6-.6 8.4 1.6 10.1 6.4Z" fill={ink} />
      <Rect x={27.0} y={13} width={10} height={25} rx={5.0} fill={ink} />
      {GRAINS.map(([x, y]) => (
        <Circle key={`${x}-${y}`} cx={x} cy={y} r={1.05} fill={drop} />
      ))}
    </Svg>
  );
}
