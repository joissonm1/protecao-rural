/**
 * Espelho em TS do `@theme` de src/app/globals.css: para a app Expo (plano do Victor) e para bibliotecas
 * que pedem cores como atributos SVG (Recharts).
 * Único sítio com hex fora do CSS. Mudar uma cor: primeiro em globals.css, depois aqui
 * (src/lib/tokens.test.ts falha se os dois divergirem). A web continua a usar só as classes do Tailwind.
 * TS puro: sem React, Next nem DOM.
 */

export const colors = {
  /* Marca */
  primary: "#003573",
  primaryHover: "#002a5c",
  primaryTint: "#dbe7f6",
  primaryDeep: "#00183a",
  primaryInk: "#00112b",
  textOnDark: "#c9d8ee",
  /** Só sobre azul; nunca texto sobre branco. */
  accent: "#00c800",
  secondary: "#2f6b3a",

  /* Superfícies e bordas */
  bg: "#f3f8fb",
  surface: "#ffffff",
  surfaceMuted: "#f8fafc",
  border: "#d5dee8",
  borderSubtle: "#edf1f5",

  /* Texto */
  text: "#1f3047",
  text2: "#5b6676",
  text3: "#646f7d",
  textNav: "#3a4a5e",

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
  neutralBg: "#eef2f6",

  /* Desactivado */
  disabledBg: "#e6ebf1",
  disabledFg: "#7a8594",

  /* Gráficos */
  chartRain: "#2b7bd8",
  /** Só tracejado. */
  chartNormal: "#8a97a8",
} as const;

/**
 * Cores para bibliotecas que as pedem como atributos SVG (Recharts no RainChart). Mesmos valores de sempre,
 * agora tirados de `colors`.
 */
export const chartColors = {
  rain: colors.chartRain,
  normal: colors.chartNormal,
  grid: colors.borderSubtle,
  axis: colors.text3,
  tick: colors.text2,
  /** Limiar de activação (warning). */
  trigger: colors.warning,
  /** Limiar de saída (error). */
  exit: colors.error,
} as const;

export const fonts = {
  sans: '"Inter Variable", Inter, system-ui, sans-serif',
  display: '"Plus Jakarta Sans Variable", "Inter Variable", sans-serif',
  mono: "ui-monospace, SFMono-Regular, Menlo, monospace",
} as const;

/** Tamanhos de letra (px). No cliente o corpo é ≥ 16 px (plano, regra 4). */
export const fontSize = {
  display: 44,
  pageTitle: 28,
  h2: 24,
  section: 18,
  body: 15,
  small: 13,
  caption: 12,
  number: 28,
} as const;

/** Raios (px). */
export const radius = {
  card: 12,
  control: 10,
  nav: 8,
  chip: 999,
  panel: 24,
  tile: 14,
} as const;

/** Base do espaçamento (px) e escala 4·8·12·16·24·32·48·64. */
export const spacingBase = 4;
export const spacing = [4, 8, 12, 16, 24, 32, 48, 64] as const;
export const space = (n: number) => n * spacingBase;

export const shadows = {
  card: "0 1px 2px rgba(0, 30, 70, 0.04), 0 8px 24px rgba(0, 30, 70, 0.06)",
  cardHover: "0 2px 4px rgba(0, 30, 70, 0.05), 0 14px 32px rgba(0, 30, 70, 0.1)",
  overlay: "0 12px 24px rgba(0, 30, 70, 0.2)",
  focusSoft: "0 0 0 3px #dbe7f6",
} as const;

export const layout = { containerPortal: 1280 } as const;

export const tokens = { colors, fonts, fontSize, radius, spacingBase, spacing, shadows, layout } as const;
export type Tokens = typeof tokens;
export type ColorToken = keyof typeof colors;
