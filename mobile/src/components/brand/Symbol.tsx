import { Image } from "react-native";

/**
 * Símbolo da NOSSA (decisão 156: voltam o logótipo e as cores da NOSSA; substitui a gota com a espiga das
 * decisões 141 e 147). Forma original, sem cantos acrescentados. `onDark` leva um contorno claro para se ver
 * sobre o azul-marinho ou o verde.
 */
type Props = { size?: number; tone?: "onDark" | "onLight" };

export function Symbol({ size = 48, tone = "onDark" }: Props) {
  return (
    <Image
      source={require("../../../assets/nossa-mark.png")}
      accessibilityIgnoresInvertColors
      style={{
        width: size,
        height: size,
        borderWidth: tone === "onDark" ? 1 : 0,
        borderColor: "rgba(255,255,255,0.25)",
      }}
    />
  );
}
