import { type TextStyle } from "react-native";
import { colors } from "./colors";
import { scaleTextStyle } from "./tablet";

export { colors };
export { motion, stackMotion, useReducedMotion } from "./motion";
export { CONTENT_MAX, contentColumn, useSideGutter } from "./layout";
export { IS_TABLET, scaleFont } from "./tablet";
export type { ColorToken } from "./colors";

/** Nomes registados com useFonts em app/_layout.tsx. */
export const fonts = {
  body: "AtkinsonHyperlegibleNext_400Regular",
  bodyItalic: "AtkinsonHyperlegibleNext_400Regular_Italic",
  bodyMedium: "AtkinsonHyperlegibleNext_500Medium",
  bodySemibold: "AtkinsonHyperlegibleNext_600SemiBold",
  bodyBold: "AtkinsonHyperlegibleNext_700Bold",
  display: "BricolageGrotesque_600SemiBold",
  displayBold: "BricolageGrotesque_700Bold",
  /** Números de apólice, referências: algarismos todos da mesma largura (decisão 145). */
  mono: "AtkinsonHyperlegibleMono_400Regular",
} as const;

/** Escala 4·8·12·16·24·32·48·64 (skill §8). */
export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 6: 24, 8: 32, 12: 48, 16: 64 } as const;

/** Decisão 145: cantos conforme o tamanho (xs 8 · sm 16 · md 24 · lg 32 · pílula). `card`/`control` ficam por compatibilidade. */
export const radius = { xs: 8, sm: 16, md: 24, lg: 32, pill: 999, card: 24, control: 999, chip: 999 } as const;

/** Sombra só no que flutua (barra de separadores, folhas). */
export const shadow = {
  float: { shadowColor: "#143057", shadowOpacity: 0.25, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 10 },
  modal: { shadowColor: "#143057", shadowOpacity: 0.2, shadowRadius: 32, shadowOffset: { width: 0, height: 16 }, elevation: 16 },
} as const;

/** Área de toque mínima no cliente (skill §8). */
export const TOUCH_MIN = 48;
/** Acções principais (decisão 145). */
export const TOUCH_MAIN = 56;

const tabular: TextStyle = { fontVariant: ["tabular-nums"] };

/**
 * Tipografia mobile (skill §8): Display 32 · H1 26 · H2 20 · H3 17 · Body 16 · Small 14 · Caption 12.
 * No cliente o corpo nunca desce de 16; valores em Kz 28–36. No iPad tudo 15 % maior (decisão 135).
 */
const baseType = {
  display: { fontFamily: fonts.displayBold, fontSize: 32, lineHeight: 38, color: colors.text },
  h1: { fontFamily: fonts.displayBold, fontSize: 26, lineHeight: 32, color: colors.text },
  h2: { fontFamily: fonts.displayBold, fontSize: 22, lineHeight: 28, color: colors.text },
  h3: { fontFamily: fonts.display, fontSize: 18, lineHeight: 24, color: colors.text },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: colors.text },
  bodyStrong: { fontFamily: fonts.bodySemibold, fontSize: 16, lineHeight: 24, color: colors.text },
  muted: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: colors.text2 },
  small: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.text2 },
  label: { fontFamily: fonts.bodySemibold, fontSize: 14, lineHeight: 20, color: colors.text },
  caption: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16, color: colors.text2 },
  caps: {
    fontFamily: fonts.bodySemibold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.72,
    textTransform: "uppercase",
    color: colors.text2,
  },
  /** Valores em Kz no cliente. */
  money: { fontFamily: fonts.bodyBold, fontSize: 32, lineHeight: 38, color: colors.text, ...tabular },
  num: tabular,
} satisfies Record<string, TextStyle>;

export const type = Object.fromEntries(
  Object.entries(baseType).map(([k, v]) => [k, scaleTextStyle(v as Record<string, unknown>)]),
) as typeof baseType;

/** Anel de foco (2 px info). Usar em componentes com estado de foco. */
export const focusRing = { borderWidth: 2, borderColor: colors.info } as const;
