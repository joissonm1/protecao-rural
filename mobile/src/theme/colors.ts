import type { ColorToken as WebColorToken } from "@shared/lib/tokens";

/**
 * Paleta da app com as cores da NOSSA, o verde à frente (decisão 156; substitui a «Terra» da decisão 141):
 * verde NOSSA escurecido para AA (botões, superfícies de marca), azul-marinho do logótipo (texto, secções
 * escuras), verde-lima do logótipo como destaque e branco nas superfícies. Os nomes são os mesmos da web.
 * Contraste AA verificado: branco/primary 5,3 · textOnDark/primary 4,7 · text/bg 12,3 · primaryDeep/accent 6,8.
 * Sobre `accent` (lima) o texto é `primaryDeep`, nunca `primary` (2,7:1).
 */
export const colors = {
  /* Marca: verde do massango */
  primary: "#3b7a16",
  primaryHover: "#2f6512",
  primaryTint: "#eaf3dc",
  primaryDeep: "#143057",
  primaryInk: "#0c1f3a",
  textOnDark: "#eef5e6",
  /** Ouro do grão. Só sobre verde escuro ou como desenho; nunca texto sobre claro. */
  accent: "#9ac93e",
  /** Folha: lavra, cultura, regiões no mapa. */
  secondary: "#2f6b12",

  /* Superfícies: areia */
  bg: "#f5f8f3",
  /** Superfície elevada: areia com 4% de verde (decisão 145). Também é o «areia» do texto sobre verde. */
  surface: "#ffffff",
  surfaceMuted: "#eef3ea",
  /** Sem bordas em cartões (decisão 145); fica para campos e separadores. */
  border: "#d5dfd0",
  borderSubtle: "#e7eee3",

  /* Texto */
  /** Todo o texto é verde-massango: não há preto na app (decisão 145). */
  text: "#143057",
  /** Verde a 80% sobre areia (5,1:1). */
  text2: "#4d5f78",
  text3: "#56667c",
  textNav: "#24406a",

  /* Semânticas: base · fundo · texto sobre fundo */
  success: "#12803c",
  successBg: "#e3fae5",
  successFg: "#0b5a2a",
  warning: "#b54708",
  warningBg: "#fef3e2",
  warningFg: "#7a2e05",
  warningStripe: "#fde7c7",
  error: "#b42318",
  errorBg: "#fdecea",
  errorFg: "#7a1a12",
  info: "#1d63c7",
  infoBg: "#e8f1fc",
  infoFg: "#173e7a",
  neutralBg: "#eef2ee",

  /* Desactivado */
  disabledBg: "#e6ebe4",
  disabledFg: "#6f7a86",

  /* Gráficos */
  chartRain: "#2b7bd8",
  /** Só tracejado. */
  chartNormal: "#8a97a8",

  /* Só da app */
  /** Terra vermelha do Cunene: destaques quentes, fundos de secção. Texto branco por cima (5,9:1). */
  earth: "#143057",
  earthTint: "#dbe7f6",
  /** Céu e chuva em ilustrações e fundos de estado. */
  sky: "#d7e7f5",
  /** Areia pura (texto sobre verde, quando é preciso o tom mais claro). */
  sand: "#f5f8f3",
} as const satisfies Record<WebColorToken, string> & Record<string, string>;

export type ColorToken = keyof typeof colors;
