import Svg, { Ellipse, Path } from "react-native-svg";
import { colors } from "@/theme";

/**
 * Símbolo da Protecção Rural (decisão 141): uma gota de chuva com uma espiga de massango dentro.
 * Diz as duas coisas do produto: a chuva que medimos e a colheita que protegemos.
 * `onDark`: gota em ouro do grão, espiga em verde escuro (sobre fundos verdes).
 * `onLight`: gota em verde massango, espiga em ouro (sobre areia ou branco).
 */
type Props = { size?: number; tone?: "onDark" | "onLight" };

// Grãos da espiga: [cx, cy, rotação]; alternam à esquerda e à direita do caule.
const GRAINS: [number, number, number][] = [
  [28.6, 24, -28],
  [35.4, 24, 28],
  [28.2, 29.5, -28],
  [35.8, 29.5, 28],
  [28.4, 35, -28],
  [35.6, 35, 28],
  [29.2, 40.2, -24],
  [34.8, 40.2, 24],
];

export function Symbol({ size = 48, tone = "onDark" }: Props) {
  const drop = tone === "onDark" ? colors.accent : colors.primary;
  const ink = tone === "onDark" ? colors.primaryDeep : colors.accent;
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Path d="M32 3C32 3 11 27.5 11 41.5a21 21 0 0 0 42 0C53 27.5 32 3 32 3Z" fill={drop} />
      {/* Caule e folha */}
      <Path d="M32 56V20" stroke={ink} strokeWidth={2.4} strokeLinecap="round" />
      <Path d="M32 50c-6-1.5-9.5-5-10.5-9.5 5 .8 8.6 3.6 10.5 9.5Z" fill={ink} />
      {/* Espiga */}
      {GRAINS.map(([cx, cy, r]) => (
        <Ellipse key={`${cx}-${cy}`} cx={cx} cy={cy} rx={3.1} ry={2.3} fill={ink} transform={`rotate(${r} ${cx} ${cy})`} />
      ))}
      <Ellipse cx={32} cy={18.6} rx={2.2} ry={3} fill={ink} />
    </Svg>
  );
}
