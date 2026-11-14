import { Text as RNText, type TextProps } from "react-native";
import { type } from "@/theme";

type Variant = keyof typeof type;

/** Texto com a escala tipográfica do tema. Corpo ≥ 16 no cliente. */
export function Text({ variant = "body", style, ...rest }: TextProps & { variant?: Variant }) {
  return <RNText style={[type[variant], style]} maxFontSizeMultiplier={1.6} {...rest} />;
}
