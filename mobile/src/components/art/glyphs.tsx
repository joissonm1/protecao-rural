import Svg, { Circle, Ellipse, Path, Rect } from "react-native-svg";
import { art } from "./palette";

/**
 * Ícones próprios da app (decisão 130). Os atalhos do Início usam ícones a cores (dois tons, sem gradiente),
 * desenhados numa grelha de 48. A barra de separadores usa traço quando inactiva e preenchimento quando
 * activa, numa grelha de 24. Decorativos: o rótulo ao lado diz o que são.
 */

export type GlyphName = "simular" | "lavras" | "chuva" | "pagamentos" | "apolice" | "novaLavra" | "ussd" | "conversa" | "avisos";

export function Glyph({ name, size = 30 }: { name: GlyphName; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      {GLYPHS[name]}
    </Svg>
  );
}

const check = (x: number, y: number, s = 1) => `M${x - 5 * s} ${y} L${x - 1.5 * s} ${y + 3.5 * s} L${x + 5 * s} ${y - 3 * s}`;

const GLYPHS: Record<GlyphName, React.ReactNode> = {
  simular: (
    <>
      <Path d="M24 5 L39 10.5 V22 C39 32 32.5 39.5 24 43 C15.5 39.5 9 32 9 22 V10.5 Z" fill={art.leafMid} />
      <Path d="M24 5 L9 10.5 V22 C9 32 15.5 39.5 24 43 Z" fill={art.leaf} />
      <Path d="M24 16.5 V31.5 M16.5 24 H31.5" stroke={art.white} strokeWidth={3.6} strokeLinecap="round" />
    </>
  ),
  lavras: (
    <>
      <Path d="M5 31 L28 23 L43 32 L20 42 Z" fill={art.leafMid} />
      <Path d="M10.5 33.5 L32 25.5 M15 36 L36.5 28 M19.5 38.6 L40 30.5" stroke={art.leaf} strokeWidth={2.4} strokeLinecap="round" />
      <Path d="M20 42 L43 32 V34.5 L20 44.5 L5 33.5 V31 Z" fill={art.soil} />
      <Path d="M24 24 V10" stroke={art.leaf} strokeWidth={2.6} strokeLinecap="round" />
      <Path d="M24 16 C17.5 16 14.5 12 14.5 8.5 C20 8.5 24 11.5 24 16 Z" fill={art.leafLight} />
      <Path d="M24 13 C30.5 13 33.5 9 33.5 5.5 C28 5.5 24 8.5 24 13 Z" fill={art.leafMid} />
    </>
  ),
  chuva: (
    <>
      <Rect x={7} y={19} width={34} height={12} rx={6} fill={art.rainSoft} />
      <Circle cx={17} cy={20} r={8} fill={art.rainSoft} />
      <Circle cx={27} cy={16} r={10} fill={art.rainSoft} />
      <Circle cx={35} cy={22} r={6.5} fill={art.rainSoft} />
      <Rect x={9} y={26} width={30} height={5} rx={2.5} fill={art.rain} opacity={0.45} />
      <Path d="M15 35 C17 38 17.6 39.4 17.6 40.4 A2.6 2.6 0 0 1 12.4 40.4 C12.4 39.4 13 38 15 35 Z" fill={art.rain} />
      <Path d="M24 37 C26 40 26.6 41.4 26.6 42.4 A2.6 2.6 0 0 1 21.4 42.4 C21.4 41.4 22 40 24 37 Z" fill={art.navy} />
      <Path d="M33 35 C35 38 35.6 39.4 35.6 40.4 A2.6 2.6 0 0 1 30.4 40.4 C30.4 39.4 31 38 33 35 Z" fill={art.rain} />
    </>
  ),
  pagamentos: (
    <>
      <Circle cx={34} cy={12} r={7.5} fill={art.grainDeep} />
      <Circle cx={33} cy={11} r={7.5} fill={art.sun} />
      <Circle cx={33} cy={11} r={4.4} fill={art.sunPale} />
      <Path d="M10 16 L30 9 L32.5 16 Z" fill={art.navySoft} />
      <Rect x={6} y={15} width={34} height={25} rx={6} fill={art.navy} />
      <Rect x={6} y={15} width={34} height={6} rx={3} fill={art.navySoft} />
      <Rect x={28} y={23} width={14} height={11} rx={4} fill={art.navySoft} />
      <Circle cx={33.5} cy={28.5} r={2.3} fill={art.accent} />
    </>
  ),
  apolice: (
    <>
      <Rect x={9} y={5} width={26} height={34} rx={4.5} fill={art.white} stroke={art.navy} strokeWidth={2.2} />
      <Rect x={14} y={12} width={16} height={3.2} rx={1.6} fill={art.navy} />
      <Rect x={14} y={19} width={12} height={3.2} rx={1.6} fill={art.rainSoft} />
      <Rect x={14} y={26} width={9} height={3.2} rx={1.6} fill={art.rainSoft} />
      <Path d="M35 24 L44 27.5 V33 C44 38.5 40.2 42.4 35 44.4 C29.8 42.4 26 38.5 26 33 V27.5 Z" fill={art.white} />
      <Path d="M35 26.2 L42 29 V33 C42 37.4 39 40.6 35 42.2 C31 40.6 28 37.4 28 33 V29 Z" fill={art.leafMid} />
      <Path d={check(35, 33.6, 0.8)} stroke={art.white} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </>
  ),
  novaLavra: (
    <>
      <Ellipse cx={24} cy={43} rx={10} ry={2.6} fill={art.shade} />
      <Path d="M24 42 C20.5 36.5 11 29.5 11 19.5 A13 13 0 1 1 37 19.5 C37 29.5 27.5 36.5 24 42 Z" fill={art.cloth} />
      <Path d="M24 42 C20.5 36.5 11 29.5 11 19.5 A13 13 0 0 1 24 6.5 Z" fill={art.clothDeep} />
      <Path d="M24 13.5 V25.5 M18 19.5 H30" stroke={art.white} strokeWidth={3.4} strokeLinecap="round" />
    </>
  ),
  ussd: (
    <>
      <Rect x={13} y={4} width={22} height={40} rx={5} fill={art.navy} />
      <Rect x={16} y={8} width={16} height={13} rx={2.5} fill={art.rainSoft} />
      <Path d="M19 14.5 H29" stroke={art.white} strokeWidth={2} strokeLinecap="round" />
      {[0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => <Circle key={`${r}${c}`} cx={18.5 + c * 5.5} cy={26 + r * 5} r={1.7} fill={r === 2 && c === 1 ? art.accent : art.white} />),
      )}
      <Rect x={13} y={4} width={7} height={40} rx={4} fill={art.navySoft} opacity={0.35} />
    </>
  ),
  conversa: (
    <>
      <Path d="M8 10 H32 A5 5 0 0 1 37 15 V27 A5 5 0 0 1 32 32 H18 L11 38 V32 H8 A5 5 0 0 1 3 27 V15 A5 5 0 0 1 8 10 Z" fill={art.navy} />
      <Path d="M20 21 H36 A4 4 0 0 1 40 25 V33 A4 4 0 0 1 36 37 H34 V42 L28 37 H20 A4 4 0 0 1 16 33 V25 A4 4 0 0 1 20 21 Z" fill={art.leafMid} />
      <Circle cx={12} cy={21} r={2} fill={art.white} />
      <Circle cx={18} cy={21} r={2} fill={art.white} />
      <Circle cx={24} cy={29} r={1.8} fill={art.white} />
      <Circle cx={29} cy={29} r={1.8} fill={art.white} />
      <Circle cx={34} cy={29} r={1.8} fill={art.white} />
    </>
  ),
  avisos: (
    <>
      <Circle cx={24} cy={7} r={3} fill={art.navy} />
      <Path d="M24 8 C16 8 11 14 11 22 V29 L7.5 34.5 A1.5 1.5 0 0 0 8.8 37 H39.2 A1.5 1.5 0 0 0 40.5 34.5 L37 29 V22 C37 14 32 8 24 8 Z" fill={art.navy} />
      <Path d="M24 8 C16 8 11 14 11 22 V29 L7.5 34.5 A1.5 1.5 0 0 0 8.8 37 H18 L17 29 V22 C17 15 19.5 9.5 24 8 Z" fill={art.navySoft} />
      <Path d="M19 39 A5 5 0 0 0 29 39 Z" fill={art.sun} />
      <Circle cx={37} cy={10} r={6} fill={art.cloth} />
    </>
  ),
};

/* ---------- barra de separadores (24) ---------- */

export type TabGlyphName = "inicio" | "apolice" | "avisos";

export function TabGlyph({ name, active, color, size = 24 }: { name: TabGlyphName; active: boolean; color: string; size?: number }) {
  const stroke = { stroke: color, strokeWidth: 1.9, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === "inicio" ? (
        active ? (
          <>
            <Path d="M3.5 10.6 L12 3.6 L20.5 10.6 V19 A2 2 0 0 1 18.5 21 H14.5 V15.5 A2.5 2.5 0 0 0 9.5 15.5 V21 H5.5 A2 2 0 0 1 3.5 19 Z" fill={color} />
            <Rect x={10.4} y={16} width={3.2} height={5} rx={1.2} fill={art.accent} />
          </>
        ) : (
          <Path d="M4 10.8 L12 4.2 L20 10.8 V19 A1.6 1.6 0 0 1 18.4 20.6 H14.6 V15.6 A2.6 2.6 0 0 0 9.4 15.6 V20.6 H5.6 A1.6 1.6 0 0 1 4 19 Z" fill="none" {...stroke} />
        )
      ) : name === "apolice" ? (
        active ? (
          <>
            <Path d="M12 2.6 L20 5.8 V11.6 C20 16.4 16.6 20 12 21.6 C7.4 20 4 16.4 4 11.6 V5.8 Z" fill={color} />
            <Path d="M8.6 12 L11 14.4 L15.6 9.6" stroke={art.accent} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </>
        ) : (
          <>
            <Path d="M12 3.2 L19.4 6.2 V11.6 C19.4 16 16.3 19.4 12 20.9 C7.7 19.4 4.6 16 4.6 11.6 V6.2 Z" fill="none" {...stroke} />
            <Path d="M8.9 12 L11 14.1 L15.2 9.9" fill="none" {...stroke} />
          </>
        )
      ) : active ? (
        <>
          <Path d="M12 3 C8.4 3 6 5.8 6 9.4 V13.2 L4.4 16 A0.9 0.9 0 0 0 5.2 17.4 H18.8 A0.9 0.9 0 0 0 19.6 16 L18 13.2 V9.4 C18 5.8 15.6 3 12 3 Z" fill={color} />
          <Path d="M9.6 19.4 A2.6 2.6 0 0 0 14.4 19.4 Z" fill={art.accent} />
        </>
      ) : (
        <>
          <Path d="M12 3.6 C8.8 3.6 6.6 6.1 6.6 9.4 V13.4 L5.1 16 A0.7 0.7 0 0 0 5.7 16.9 H18.3 A0.7 0.7 0 0 0 18.9 16 L17.4 13.4 V9.4 C17.4 6.1 15.2 3.6 12 3.6 Z" fill="none" {...stroke} />
          <Path d="M10 19.6 A2.2 2.2 0 0 0 14 19.6" fill="none" {...stroke} />
        </>
      )}
    </Svg>
  );
}
