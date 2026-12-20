import Svg, { Circle, ClipPath, Defs, Ellipse, G, Path, Rect } from "react-native-svg";
import { art } from "./palette";

/**
 * Ilustrações próprias da app (decisão 130): cenas do campo angolano em cores chapadas, com volume dado por um
 * segundo tom (sem gradientes, D-030). Decorativas: o texto ao lado diz o mesmo, por isso ficam fora da
 * leitura do ecrã. Todas em viewBox 320 × 260, menos as dos estados vazios (200 × 160).
 */

type Props = { width?: number };
const SCENE = { w: 320, h: 260 };

function Scene({ width = 300, bg, children, front }: Props & { bg: string; children: React.ReactNode; front?: React.ReactNode }) {
  const id = `c${bg.replace(/[^a-z0-9]/gi, "")}`;
  return (
    <Svg width={width} height={(width * SCENE.h) / SCENE.w} viewBox={`0 0 ${SCENE.w} ${SCENE.h}`}>
      <Defs>
        <ClipPath id={id}>
          <Circle cx={160} cy={122} r={108} />
        </ClipPath>
      </Defs>
      <Ellipse cx={160} cy={236} rx={118} ry={7} fill={art.shade} />
      <G clipPath={`url(#${id})`}>
        <Rect x={0} y={0} width={320} height={260} fill={bg} />
        {children}
      </G>
      {front}
    </Svg>
  );
}

/* ---------- peças ---------- */

function Cloud({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      <Rect x={0} y={10} width={56} height={12} rx={6} fill={art.cloud} />
      <Circle cx={14} cy={12} r={10} fill={art.cloud} />
      <Circle cx={30} cy={7} r={13} fill={art.cloud} />
      <Circle cx={45} cy={13} r={8} fill={art.cloud} />
      <Rect x={4} y={17} width={48} height={5} rx={2.5} fill={art.cloudShade} />
    </G>
  );
}

function Sparkle({ x, y, s = 1, color = art.sun }: { x: number; y: number; s?: number; color?: string }) {
  return (
    <Path
      d={`M${x} ${y - 7 * s} Q${x + 1.2 * s} ${y - 1.2 * s} ${x + 7 * s} ${y} Q${x + 1.2 * s} ${y + 1.2 * s} ${x} ${y + 7 * s} Q${x - 1.2 * s} ${y + 1.2 * s} ${x - 7 * s} ${y} Q${x - 1.2 * s} ${y - 1.2 * s} ${x} ${y - 7 * s}Z`}
      fill={color}
    />
  );
}

function Acacia({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      <Path d="M0 30 C0 18 -4 10 -12 4 M0 18 C4 10 10 6 18 4" stroke={art.soilDeep} strokeWidth={3.5} strokeLinecap="round" fill="none" />
      <Ellipse cx={2} cy={0} rx={30} ry={8} fill={art.leaf} />
      <Ellipse cx={-2} cy={-5} rx={21} ry={5.5} fill={art.leafMid} />
    </G>
  );
}

function Landscape() {
  return (
    <>
      <Path d="M40 168 C90 140 140 146 176 160 C214 174 252 150 300 156 L300 240 H30 Z" fill={art.hillFar} />
      <Path d="M30 194 C90 174 170 178 230 188 C260 193 285 188 300 184 L300 240 H30 Z" fill={art.hill} />
      <Path d="M30 214 C110 204 210 206 300 214 V240 H30 Z" fill={art.sand} />
    </>
  );
}

function Drop({ x, y, s = 1, color = art.rain }: { x: number; y: number; s?: number; color?: string }) {
  return (
    <Path
      d={`M${x} ${y - 8 * s} C${x + 4 * s} ${y - 2 * s} ${x + 5 * s} ${y + 1 * s} ${x + 5 * s} ${y + 3 * s} A${5 * s} ${5 * s} 0 0 1 ${x - 5 * s} ${y + 3 * s} C${x - 5 * s} ${y + 1 * s} ${x - 4 * s} ${y - 2 * s} ${x} ${y - 8 * s}Z`}
      fill={color}
    />
  );
}

/** Pé de milho (decisão 181): caule, folhas compridas em arco, a bandeira no topo e uma maçaroca de lado. */
function Milho({ x, y, h = 22 }: { x: number; y: number; h?: number }) {
  const top = y - h;
  return (
    <G>
      <Path d={`M${x} ${y} V${top}`} stroke={art.leafMid} strokeWidth={2.2} strokeLinecap="round" />
      {/* folhas, alternadas e caídas nas pontas */}
      <Path d={`M${x} ${y - h * 0.25} C${x - 7} ${y - h * 0.45} ${x - 12} ${y - h * 0.42} ${x - 15} ${y - h * 0.22}`} stroke={art.leafMid} strokeWidth={2.2} strokeLinecap="round" fill="none" />
      <Path d={`M${x} ${y - h * 0.5} C${x + 7} ${y - h * 0.72} ${x + 12} ${y - h * 0.68} ${x + 15} ${y - h * 0.46}`} stroke={art.leafLight} strokeWidth={2.2} strokeLinecap="round" fill="none" />
      <Path d={`M${x} ${y - h * 0.78} C${x - 5} ${y - h * 0.95} ${x - 9} ${y - h * 0.93} ${x - 11} ${y - h * 0.78}`} stroke={art.leafLight} strokeWidth={2} strokeLinecap="round" fill="none" />
      {/* bandeira (flor macho) */}
      <Path d={`M${x} ${top} L${x} ${top - 7} M${x} ${top - 3} L${x - 3.5} ${top - 8} M${x} ${top - 3} L${x + 3.5} ${top - 8}`} stroke={art.grain} strokeWidth={1.4} strokeLinecap="round" />
      {/* maçaroca com a palha */}
      <G transform={`rotate(-22 ${x + 2} ${y - h * 0.4})`}>
        <Ellipse cx={x + 4.5} cy={y - h * 0.4 - 4} rx={2.8} ry={6.2} fill={art.grain} />
        <Path d={`M${x + 1.6} ${y - h * 0.4 + 2} C${x + 0.5} ${y - h * 0.4 - 4} ${x + 1.5} ${y - h * 0.4 - 8} ${x + 3.6} ${y - h * 0.4 - 10}`} stroke={art.leafLight} strokeWidth={1.8} strokeLinecap="round" fill="none" />
        <Path d={`M${x + 4.5} ${y - h * 0.4 - 10.5} l0.8 -3`} stroke={art.grainDeep} strokeWidth={1.2} strokeLinecap="round" />
      </G>
    </G>
  );
}

/** Lavra vista de cima, com a fronteira marcada a tracejado (o polígono que o agricultor desenha). */
function Plot({ dx = 0, dy = 0, s = 1 }: { dx?: number; dy?: number; s?: number }) {
  const rows = [0.2, 0.4, 0.6, 0.8].map((t) => `M${58 + 6 * t} ${206 + 34 * t} L${156 + 20 * t} ${196 + 36 * t}`).join(" ");
  return (
    <G transform={`translate(${dx} ${dy}) scale(${s})`}>
      <Path d="M58 206 L156 196 L176 232 L64 240 Z" fill={art.leafMid} />
      <Path d={rows} stroke={art.leaf} strokeWidth={3.5} strokeLinecap="round" />
      <Path d="M64 240 L176 232" stroke={art.soil} strokeWidth={4} strokeLinecap="round" />
      <Path d="M58 206 L156 196 L176 232 L64 240 Z" fill="none" stroke={art.navy} strokeWidth={2} strokeDasharray="6 4" strokeLinejoin="round" />
    </G>
  );
}

function Pin({ x, y, r = 20, color = art.navy }: { x: number; y: number; r?: number; color?: string }) {
  // (x, y) é a ponta do pino.
  const cy = y - r * 1.9;
  return (
    <G>
      <Ellipse cx={x} cy={y + 1} rx={r * 0.45} ry={r * 0.13} fill={art.shade} />
      <Path d={`M${x} ${y} C${x - r * 0.3} ${y - r * 0.5} ${x - r} ${cy + r * 0.8} ${x - r} ${cy} A${r} ${r} 0 1 1 ${x + r} ${cy} C${x + r} ${cy + r * 0.8} ${x + r * 0.3} ${y - r * 0.5} ${x} ${y}Z`} fill={color} />
      <Path d={`M${x - r * 0.55} ${cy - r * 0.55} A${r * 0.78} ${r * 0.78} 0 0 1 ${x + r * 0.2} ${cy - r * 0.76}`} stroke={art.white} strokeOpacity={0.35} strokeWidth={r * 0.14} strokeLinecap="round" fill="none" />
      <Circle cx={x} cy={cy} r={r * 0.45} fill={art.white} />
      <Circle cx={x} cy={cy} r={r * 0.22} fill={art.accent} />
    </G>
  );
}

function ShieldBadge({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      <Path d="M0 -14 L14 -9 V0 C14 9 8 15 0 18 C-8 15 -14 9 -14 0 V-9 Z" fill={art.white} />
      <Path d="M0 -11 L11 -7 V0 C11 7 6.5 12 0 14.6 C-6.5 12 -11 7 -11 0 V-7 Z" fill={art.leafMid} />
      <Path d="M0 -11 L-11 -7 V0 C-11 7 -6.5 12 0 14.6 Z" fill={art.leaf} />
      <Path d="M-5 1 L-1.2 4.8 L6 -3" stroke={art.white} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </G>
  );
}

/** A agricultora, de costas: lenço, t-shirt e pano, com um molho de maçarocas de milho ao colo. */
function Farmer({ x, y }: { x: number; y: number }) {
  // (x, y) = centro dos pés. Desenhada para x = 238, y = 236.
  const stalks: [number, number, number][] = [
    [178, 104, -22],
    [189, 97, -12],
    [200, 99, 0],
    [209, 106, 12],
    [184, 116, -30],
  ];
  return (
    <G transform={`translate(${x - 238} ${y - 236})`}>
      <Ellipse cx={238} cy={236} rx={32} ry={5} fill={art.shade} />
      {/* pano */}
      <Path d="M218 170 H258 L268 233 Q238 239 208 233 Z" fill={art.cloth} />
      <Path d="M250 170 H258 L268 233 Q263 234.6 258 235 Z" fill={art.clothDeep} opacity={0.55} />
      <Path d="M213.2 200 H262.8 L264.3 210 H211.7 Z" fill={art.sun} />
      <Path d="M221 186 l4.5 -4 l4.5 4 l4.5 -4 l4.5 4 l4.5 -4 l4.5 4 l4.5 -4 l4.5 4" stroke={art.sunPale} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {[214, 222, 230, 238, 246, 254, 262].map((cx) => (
        <Circle key={cx} cx={cx} cy={222} r={2.3} fill={art.clothDeep} />
      ))}
      {/* tronco e mangas */}
      <Path d="M220 124 L209 142 L219 147 L224 133 Z" fill={art.shirt} />
      <Path d="M256 124 L267 142 L257 147 L252 133 Z" fill={art.shirtShade} />
      <Path d="M219 127 Q222 118 238 117 Q254 118 257 127 L260 172 H216 Z" fill={art.shirt} />
      <Path d="M248 118.5 Q255 120 257 127 L260 172 H250 Z" fill={art.shirtShade} />
      {/* braço direito, ao longo do corpo */}
      <Path d="M262 145 L264 168" stroke={art.skin} strokeWidth={8} strokeLinecap="round" />
      {/* maçarocas de milho */}
      {stalks.map(([tx, ty]) => (
        <Path key={`s${tx}`} d={`M200 164 L${tx} ${ty + 10}`} stroke={art.leafMid} strokeWidth={2} strokeLinecap="round" />
      ))}
      <Path d="M200 160 C188 147 180 141 168 139 C180 147 186 153 196 163 Z" fill={art.leafMid} />
      <Path d="M202 158 C211 142 219 136 229 132 C221 142 213 150 204 162 Z" fill={art.leafLight} />
      {stalks.map(([tx, ty, rot]) => (
        <G key={`h${tx}`} transform={`rotate(${rot} ${tx} ${ty})`}>
          <Ellipse cx={tx} cy={ty} rx={5.2} ry={11} fill={art.grain} />
          {/* grãos em filas */}
          <Path d={`M${tx - 2.4} ${ty - 7} V${ty + 7} M${tx} ${ty - 9} V${ty + 9} M${tx + 2.4} ${ty - 7} V${ty + 7}`} stroke={art.grainDeep} strokeWidth={0.9} strokeDasharray="1.6 1.4" />
          {/* palha aberta em baixo */}
          <Path d={`M${tx - 5} ${ty + 6} C${tx - 7} ${ty + 12} ${tx - 4} ${ty + 15} ${tx} ${ty + 13} C${tx + 4} ${ty + 15} ${tx + 7} ${ty + 12} ${tx + 5} ${ty + 6}`} fill={art.leafLight} />
        </G>
      ))}
      {/* braço esquerdo dobrado, a segurar o molho */}
      <Path d="M214 145 L206 160 L199 159" stroke={art.skin} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {/* pescoço, cabeça e lenço */}
      <Rect x={233} y={104} width={10} height={16} rx={3} fill={art.skinShade} />
      <Circle cx={238} cy={96} r={14} fill={art.skin} />
      <Path d="M223 98 C222 80 252 78 253 96 C253 101 251 105 249 107 L228 107 C225 105 223 101 223 98 Z" fill={art.cloth} />
      <Path d="M245 82 C252 85 254 92 253 97 C253 101 251 105 249 107 L244 107 C247 99 248 90 245 82 Z" fill={art.clothDeep} opacity={0.5} />
      <Ellipse cx={250} cy={81} rx={8.5} ry={6} fill={art.clothDeep} transform="rotate(-30 250 81)" />
      <Path d="M254 84 Q263 90 259 101" stroke={art.clothDeep} strokeWidth={4.5} strokeLinecap="round" fill="none" />
      {[
        [230, 91],
        [238, 87],
        [245, 92],
        [233, 99],
        [242, 100],
      ].map(([cx, cy]) => (
        <Circle key={`d${cx}${cy}`} cx={cx} cy={cy} r={1.9} fill={art.sunPale} />
      ))}
      <Path d="M226 105 H250" stroke={art.sun} strokeWidth={2.6} strokeLinecap="round" />
    </G>
  );
}

/* ---------- cenas ---------- */

/** Introdução 1 · «Proteja a sua lavra»: a agricultora ao lado da lavra marcada no mapa. */
export function ArtProtectField({ width }: Props) {
  return (
    <Scene
      width={width}
      bg={art.sky}
      front={
        <>
          <Plot />
          <Pin x={113} y={214} />
          <ShieldBadge x={150} y={140} s={1.1} />
          <Farmer x={240} y={236} />
          <Sparkle x={52} y={128} s={1} />
          <Sparkle x={290} y={96} s={0.8} color={art.accent} />
        </>
      }
    >
      <Circle cx={104} cy={84} r={30} fill={art.sunPale} />
      <Circle cx={104} cy={84} r={19} fill={art.sun} />
      <Cloud x={180} y={52} />
      <Landscape />
      <Acacia x={84} y={152} s={0.7} />
    </Scene>
  );
}

/** Introdução 2 · «Nós medimos a chuva»: satélite, nuvem a chover sobre o milho e um gráfico de chuva. */
export function ArtMeasureRain({ width }: Props) {
  const arcs = [
    "M224.9 91.6 A12 12 0 0 1 216.4 83.1",
    "M222.8 99.3 A20 20 0 0 1 208.7 85.2",
    "M220.8 107 A28 28 0 0 1 201 87.2",
  ];
  return (
    <Scene
      width={width}
      bg={art.sky}
      front={
        <>
          {/* gráfico da chuva com o limite tracejado */}
          <G transform="translate(214 172)">
            <Rect x={3} y={5} width={78} height={58} rx={12} fill={art.shade} />
            <Rect x={0} y={0} width={78} height={58} rx={12} fill={art.white} />
            {[
              [12, 16],
              [27, 28],
              [42, 20],
              [57, 34],
            ].map(([bx, bh]) => (
              <Rect key={bx} x={bx} y={48 - bh} width={10} height={bh} rx={3} fill={bx === 57 ? art.rain : art.rainSoft} />
            ))}
            <Path d="M8 24 H70" stroke={art.cloth} strokeWidth={2} strokeDasharray="4 3" strokeLinecap="round" />
          </G>
          {/* satélite */}
          <G transform="translate(-8 -6)">
            {arcs.map((d, i) => (
              <Path key={d} d={d} stroke={art.navy} strokeWidth={2.5} strokeLinecap="round" fill="none" opacity={1 - i * 0.28} />
            ))}
          </G>
          <G transform="translate(232 56) rotate(-25)">
            <Rect x={-44} y={-8} width={30} height={16} rx={2.5} fill={art.rain} />
            <Rect x={14} y={-8} width={30} height={16} rx={2.5} fill={art.rain} />
            <Path d="M-34 -8 V8 M-24 -8 V8 M-44 0 H-14 M24 -8 V8 M34 -8 V8 M14 0 H44" stroke={art.white} strokeWidth={1.2} opacity={0.8} />
            <Path d="M-14 0 H-10 M10 0 H14" stroke={art.navy} strokeWidth={2} />
            <Rect x={-11} y={-11} width={22} height={21} rx={4} fill={art.navy} />
            <Rect x={-11} y={-11} width={22} height={6} rx={3} fill={art.navySoft} />
            <Path d="M-7 10 Q0 19 7 10 Z" fill={art.tint} stroke={art.navy} strokeWidth={2} strokeLinejoin="round" />
            <Circle cx={0} cy={17} r={2.4} fill={art.accent} />
          </G>
          <Sparkle x={58} y={112} s={0.9} />
          <Sparkle x={294} y={150} s={0.7} color={art.accent} />
        </>
      }
    >
      <Landscape />
      <Acacia x={92} y={172} s={0.85} />
      {[124, 140, 156, 172, 188].map((px, i) => (
        <Milho key={px} x={px} y={222 - (i % 2) * 3} h={20 + (i % 3) * 3} />
      ))}
      {/* nuvem grande */}
      <Rect x={96} y={96} width={98} height={24} rx={12} fill={art.cloud} />
      <Circle cx={118} cy={97} r={18} fill={art.cloud} />
      <Circle cx={147} cy={84} r={25} fill={art.cloud} />
      <Circle cx={174} cy={99} r={16} fill={art.cloud} />
      <Rect x={100} y={111} width={90} height={9} rx={4.5} fill={art.cloudShade} />
      {[
        [114, 136],
        [134, 146],
        [152, 134],
        [172, 146],
        [124, 166],
        [162, 168],
        [182, 128],
      ].map(([dx, dy]) => (
        <Drop key={`${dx}-${dy}`} x={dx} y={dy} s={0.9} />
      ))}
    </Scene>
  );
}

/** Introdução 3 · «Recebe no telemóvel»: SMS, ecrã com o pagamento confirmado e moedas. */
export function ArtPhonePayout({ width }: Props) {
  return (
    <Scene
      width={width}
      bg={art.leafPale}
      front={
        <>
          {/* telemóvel */}
          <G transform="translate(162 128) rotate(-7)">
            <Rect x={-43} y={-80} width={92} height={166} rx={17} fill={art.shade} />
            <Rect x={-46} y={-84} width={92} height={166} rx={17} fill={art.navyDeep} />
            <Rect x={-40} y={-75} width={80} height={148} rx={11} fill={art.white} />
            <Rect x={-12} y={-80} width={24} height={4} rx={2} fill={art.navySoft} />
            <Circle cx={0} cy={-40} r={17} fill={art.leafMid} />
            <Path d="M-7.5 -40 L-2 -34.5 L8 -45" stroke={art.white} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <Rect x={-27} y={-14} width={54} height={6} rx={3} fill={art.tint} />
            <Rect x={-19} y={-3} width={38} height={5} rx={2.5} fill={art.cloudShade} />
            <Rect x={-31} y={11} width={62} height={24} rx={7} fill={art.leafPale} />
            <Circle cx={-16} cy={23} r={7} fill={art.sun} />
            <Circle cx={-16} cy={23} r={3.6} fill={art.sunPale} />
            <Rect x={-5} y={19} width={28} height={8} rx={4} fill={art.leafMid} />
            <Rect x={-31} y={46} width={62} height={15} rx={5} fill={art.navy} />
          </G>
          {/* SMS */}
          <G transform="translate(36 66)">
            <Rect x={3} y={4} width={78} height={44} rx={12} fill={art.shade} />
            <Rect x={0} y={0} width={78} height={44} rx={12} fill={art.white} />
            <Path d="M16 43 L12 56 L28 43 Z" fill={art.white} />
            <Circle cx={18} cy={22} r={9} fill={art.navy} />
            <Path d="M13.5 19.5 H22.5 V25 H13.5 Z M13.5 19.5 L18 23 L22.5 19.5" stroke={art.white} strokeWidth={1.4} strokeLinejoin="round" fill="none" />
            <Rect x={33} y={14} width={36} height={5} rx={2.5} fill={art.tint} />
            <Rect x={33} y={25} width={26} height={5} rx={2.5} fill={art.cloudShade} />
          </G>
          {/* moedas */}
          {[0, 1, 2, 3].map((i) => (
            <G key={i}>
              <Ellipse cx={238} cy={214 - i * 8} rx={19} ry={6.5} fill={art.grainDeep} />
              <Ellipse cx={238} cy={211 - i * 8} rx={19} ry={6.5} fill={art.sun} />
            </G>
          ))}
          <Ellipse cx={238} cy={187} rx={11} ry={3.4} fill={art.sunPale} />
          <G transform="translate(268 140)">
            <Circle cx={0} cy={0} r={13} fill={art.grainDeep} />
            <Circle cx={-1.5} cy={-1} r={13} fill={art.sun} />
            <Circle cx={-1.5} cy={-1} r={8.5} fill={art.sunPale} />
            <Path d="M-1.5 -5 V3" stroke={art.grainDeep} strokeWidth={2.4} strokeLinecap="round" />
          </G>
          <Path d="M282 120 l6 -6 M288 132 l8 -2" stroke={art.sun} strokeWidth={2.4} strokeLinecap="round" />
          <Sparkle x={58} y={150} s={0.9} />
          <Sparkle x={280} y={84} s={0.8} color={art.accent} />
        </>
      }
    >
      <Path d="M30 236 C50 196 74 172 106 162 C104 194 88 218 60 240 Z" fill={art.leafLight} />
      <Path d="M48 230 C64 206 80 190 100 170" stroke={art.leafMid} strokeWidth={2} fill="none" strokeLinecap="round" />
      <Path d="M296 236 C292 204 276 180 246 166 C242 196 258 220 280 240 Z" fill={art.leafMid} />
      <Path d="M284 236 C276 214 266 196 250 176" stroke={art.leaf} strokeWidth={2} fill="none" strokeLinecap="round" />
    </Scene>
  );
}

/* ---------- estados vazios (200 × 160) ---------- */

function Small({ width = 200, children }: Props & { children: React.ReactNode }) {
  return (
    <Svg width={width} height={(width * 160) / 200} viewBox="0 0 200 160">
      <Ellipse cx={100} cy={146} rx={64} ry={5} fill={art.shade} />
      <Circle cx={100} cy={80} r={64} fill={art.tint} />
      {children}
    </Svg>
  );
}

/** Sem avisos: sino entre duas folhas de milho. */
export function ArtNoNotices({ width }: Props) {
  return (
    <Small width={width}>
      <Path d="M58 140 C52 118 60 100 78 90 C80 110 74 126 58 140 Z" fill={art.leafLight} />
      <Path d="M144 140 C150 118 142 100 124 92 C122 112 128 128 144 140 Z" fill={art.leafMid} />
      <Circle cx={100} cy={38} r={6} fill={art.navy} />
      <Path d="M100 40 C80 40 68 56 68 76 V94 L60 106 H140 L132 94 V76 C132 56 120 40 100 40 Z" fill={art.navy} />
      <Path d="M100 40 C80 40 68 56 68 76 V94 L60 106 H84 L80 94 V76 C80 58 88 44 100 40 Z" fill={art.navySoft} />
      <Path d="M86 108 A14 14 0 0 0 114 108 Z" fill={art.sun} />
      <Circle cx={142} cy={50} r={15} fill={art.white} />
      <Circle cx={142} cy={50} r={12} fill={art.leafMid} />
      <Path d="M136.5 50 L140.5 54 L148 46.5" stroke={art.white} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Sparkle x={52} y={50} s={0.8} />
    </Small>
  );
}

/** Sem lavras: um talhão por marcar e o pino à espera. */
export function ArtNoFarm({ width }: Props) {
  return (
    <Small width={width}>
      <G transform="translate(-14 -94) scale(0.9)">
        <Plot />
      </G>
      <Pin x={92} y={104} r={17} />
      <Circle cx={142} cy={52} r={14} fill={art.white} />
      <Circle cx={142} cy={52} r={11} fill={art.cloth} />
      <Path d="M142 46 V58 M136 52 H148" stroke={art.white} strokeWidth={2.8} strokeLinecap="round" />
      <Sparkle x={52} y={46} s={0.8} />
    </Small>
  );
}

/** Para o cartão azul do Início: savana ao fim da tarde, com o escudo. Desenhada para fundo azul. */
export function ArtHeroSavanna({ width = 140 }: Props) {
  return (
    <Svg width={width} height={(width * 120) / 140} viewBox="0 0 140 120">
      <Circle cx={98} cy={40} r={20} fill={art.navySoft} />
      <Circle cx={98} cy={40} r={12} fill={art.sun} />
      <Path d="M0 96 C30 80 60 82 90 92 C110 98 126 92 140 88 V120 H0 Z" fill={art.leaf} />
      <G transform="translate(112 74) scale(0.62)">
        <Path d="M0 30 C0 18 -4 10 -12 4 M0 18 C4 10 10 6 18 4" stroke={art.navyDeep} strokeWidth={3.5} strokeLinecap="round" fill="none" />
        <Ellipse cx={2} cy={0} rx={30} ry={8} fill={art.navyDeep} />
      </G>
      <Path d="M0 108 C40 98 90 100 140 110 V120 H0 Z" fill={art.leafMid} />
      <ShieldBadge x={50} y={58} s={1.35} />
    </Svg>
  );
}
