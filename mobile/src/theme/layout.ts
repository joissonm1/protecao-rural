import { useWindowDimensions, type ViewStyle } from "react-native";

/**
 * iPad (decisões 129 e 135): o conteúdo fica numa coluna central de no máximo 880 pt (antes 640, que parecia
 * um telemóvel no meio do ecrã); num iPad de 11" ocupa a largura toda, com as margens normais. O fundo, os
 * cabeçalhos e a barra de separadores continuam a toda a largura. No iPhone (≤ 440 pt) nada muda.
 */
export const CONTENT_MAX = 880;

/** Para o `contentContainerStyle` de cada ecrã com scroll (e para blocos soltos, como a folha da lavra). */
export const contentColumn: ViewStyle = { width: "100%", maxWidth: CONTENT_MAX, alignSelf: "center" };

/** Margem extra de cada lado para alinhar cabeçalhos e barras com a coluna (0 no iPhone). */
export function useSideGutter(): number {
  const { width } = useWindowDimensions();
  return Math.max(0, Math.floor((width - CONTENT_MAX) / 2));
}
