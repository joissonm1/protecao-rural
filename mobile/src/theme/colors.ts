import type { ColorToken as WebColorToken } from "@shared/lib/tokens";

/**
 * Paleta própria da app «Terra» (decisão 141). A app deixa de usar as cores da NOSSA (azul #003573 e verde
 * #00C800): ganha identidade agrícola, com as cores do campo do Sul de Angola: verde do massango, ouro do grão,
 * terra vermelha, areia e o azul da chuva. A NOSSA aparece só como selo («um produto NOSSA Seguros»).
 * A web (landing e portal) continua em src/lib/tokens.ts até ser redesenhada.
 *
 * Os nomes são os mesmos da web, para todos os ecrãs mudarem sem tocar no código deles. Contraste AA
 * verificado (texto ≥ 4,5:1): primary/branco 9,8 · text2/areia 5,8 · text3/areia 4,6 · accent/primaryDeep 7,3.
 */
export const colors = {
  /* Marca: verde do massango */
  primary: "#1e4d2b",
  primaryHover: "#173d22",
  primaryTint: "#e4eedc",
  primaryDeep: "#12301b",
  primaryInk: "#0b2012",
  textOnDark: "#d9e7cf",
  /** Ouro do grão. Só sobre verde escuro ou como desenho; nunca texto sobre claro. */
  accent: "#e8b04a",
  /** Folha: lavra, cultura, regiões no mapa. */
  secondary: "#4e8a3e",

  /* Superfícies: areia */
  bg: "#f6f1e7",
  /** Superfície elevada: areia com 4% de verde (decisão 145). Também é o «areia» do texto sobre verde. */
  surface: "#ede9de",
  surfaceMuted: "#e6e1d4",
  /** Sem bordas em cartões (decisão 145); fica para campos e separadores. */
  border: "#d6d2c2",
  borderSubtle: "#e0ddd0",

  /* Texto */
  /** Todo o texto é verde-massango: não há preto na app (decisão 145). */
  text: "#1e4d2b",
  /** Verde a 80% sobre areia (5,1:1). */
  text2: "#496e51",
  text3: "#496e51",
  textNav: "#1e4d2b",

  /* Semânticas: base · fundo · texto sobre fundo */
  success: "#2e7d32",
  successBg: "#e6f2e1",
  successFg: "#1d5220",
  warning: "#b5530f",
  warningBg: "#fbebdd",
  warningFg: "#7a3408",
  warningStripe: "#f6d9be",
  error: "#b42318",
  errorBg: "#fbe9e6",
  errorFg: "#7a1a12",
  info: "#1f66b8",
  infoBg: "#e6f0fa",
  infoFg: "#163e70",
  neutralBg: "#efeadf",

  /* Desactivado */
  disabledBg: "#e9e4da",
  disabledFg: "#7e8075",

  /* Gráficos */
  chartRain: "#2b7bd8",
  /** Só tracejado. */
  chartNormal: "#8c8a80",

  /* Só da app */
  /** Terra vermelha do Cunene: destaques quentes, fundos de secção. Texto branco por cima (5,9:1). */
  earth: "#9c4f23",
  earthTint: "#f3e3d6",
  /** Céu e chuva em ilustrações e fundos de estado. */
  sky: "#d7e7f5",
  /** Areia pura (texto sobre verde, quando é preciso o tom mais claro). */
  sand: "#f6f1e7",
} as const satisfies Record<WebColorToken, string> & Record<string, string>;

export type ColorToken = keyof typeof colors;
