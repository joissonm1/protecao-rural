/**
 * Espelho em TS do `@theme` de src/app/globals.css: para a app Expo (plano do Victor) e para bibliotecas
 * que pedem cores como atributos SVG (Recharts).
 * Único sítio com hex fora do CSS. Mudar uma cor: primeiro em globals.css, depois aqui
 * (src/lib/tokens.test.ts falha se os dois divergirem). A web continua a usar só as classes do Tailwind.
 * TS puro: sem React, Next nem DOM.
 */

export const colors = {
  primary: "#3b7a16",
  primaryHover: "#2f6512",
  primaryTint: "#eaf3dc",
  primaryDeep: "#143057",
  primaryInk: "#0c1f3a",
  textOnDark: "#eef5e6",
  accent: "#9ac93e",
  secondary: "#2f6b12",
  earth: "#143057",
  bg: "#f5f8f3",
  surface: "#ffffff",
  surfaceMuted: "#eef3ea",
  border: "#d5dfd0",
  borderSubtle: "#e7eee3",
  text: "#143057",
  text2: "#4d5f78",
  text3: "#56667c",
  textNav: "#24406a",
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
  disabledBg: "#e6ebe4",
  disabledFg: "#6f7a86",
  chartRain: "#2b7bd8",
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
  /** Limiar de activação: linha vermelha (decisão 149). */
  trigger: colors.error,
  /** Limiar de saída: terra, tracejado. */
  exit: colors.earth,
} as const;

export const fonts = {
  sans: '"Atkinson Hyperlegible Next Variable", system-ui, sans-serif',
  display: '"Bricolage Grotesque Variable", system-ui, sans-serif',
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
  card: 16,
  control: 12,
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
  card: "0 1px 2px rgba(20, 48, 87, 0.04), 0 8px 24px rgba(20, 48, 87, 0.06)",
  cardHover: "0 2px 4px rgba(20, 48, 87, 0.05), 0 14px 32px rgba(20, 48, 87, 0.1)",
  overlay: "0 12px 24px rgba(20, 48, 87, 0.2)",
  focusSoft: "0 0 0 3px #eaf3dc",
} as const;

export const layout = { containerPortal: 1280 } as const;

export const tokens = { colors, fonts, fontSize, radius, spacingBase, spacing, shadows, layout } as const;
export type Tokens = typeof tokens;
export type ColorToken = keyof typeof colors;
