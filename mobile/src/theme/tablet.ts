import { Dimensions, Platform, StyleSheet } from "react-native";

/**
 * iPad e tablets (decisão 135): a letra cresce 15 % para a app não parecer um telemóvel ampliado.
 * Os tamanhos estão escritos em cada ecrã (`StyleSheet.create`), por isso a escala aplica-se num só ponto:
 * este módulo corre antes de qualquer ecrã (ver `index.js`) e envolve `StyleSheet.create`.
 * No iPhone não muda nada.
 */
export const IS_TABLET =
  (Platform.OS === "ios" && Platform.isPad) ||
  (Platform.OS === "android" && Math.min(Dimensions.get("screen").width, Dimensions.get("screen").height) >= 600);

export const TABLET_TEXT_SCALE = IS_TABLET ? 1.15 : 1;

/** Tamanho de letra (ou altura de linha) para este aparelho, arredondado ao ponto. */
export function scaleFont(size: number): number {
  return TABLET_TEXT_SCALE === 1 ? size : Math.round(size * TABLET_TEXT_SCALE);
}

type Style = Record<string, unknown>;

/** Copia um estilo com `fontSize` e `lineHeight` escalados; o resto fica igual. */
export function scaleTextStyle<T extends Style>(style: T): T {
  if (TABLET_TEXT_SCALE === 1 || style == null || typeof style !== "object") return style;
  const out: Style = { ...style };
  if (typeof out.fontSize === "number") out.fontSize = scaleFont(out.fontSize);
  if (typeof out.lineHeight === "number") out.lineHeight = scaleFont(out.lineHeight);
  return out as T;
}

let installed = false;

/** Envolve `StyleSheet.create` uma vez. Chamado por `index.js` antes do expo-router. */
export function installTabletTextScale(): void {
  if (installed || TABLET_TEXT_SCALE === 1) return;
  installed = true;
  const create = StyleSheet.create.bind(StyleSheet);
  (StyleSheet as { create: typeof StyleSheet.create }).create = ((styles: Record<string, Style>) => {
    const scaled: Record<string, Style> = {};
    for (const key of Object.keys(styles)) scaled[key] = scaleTextStyle(styles[key]);
    return create(scaled as never);
  }) as typeof StyleSheet.create;
}
