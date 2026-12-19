import { Text, View, type StyleProp, type TextStyle, type ViewStyle } from "react-native";
import { useT, type MsgKey } from "@/i18n";
import { fonts } from "@/theme";

/**
 * Texto em duas línguas (decisão 147): a língua escolhida em cima e o português por baixo, mais pequeno e a
 * 75 % da cor. Em português (ou sem tradução) mostra só uma linha. O leitor de ecrã ouve as duas.
 */
export function BiText({
  k,
  style,
  subStyle,
  wrap,
  align,
  numberOfLines,
}: {
  k: MsgKey;
  style?: StyleProp<TextStyle>;
  subStyle?: StyleProp<TextStyle>;
  wrap?: StyleProp<ViewStyle>;
  align?: "left" | "center";
  numberOfLines?: number;
}) {
  const { bi } = useT();
  const { main, pt } = bi(k);
  if (!pt) {
    // O `wrap` (margens) aplica-se também com uma só língua: sem ele o título ficava colado à borda.
    const text = (
      <Text style={[style, align ? { textAlign: align } : null]} numberOfLines={numberOfLines}>
        {main}
      </Text>
    );
    return wrap ? <View style={wrap}>{text}</View> : text;
  }
  return (
    <View style={wrap} accessible accessibilityLabel={`${main}. ${pt}`}>
      <Text style={[style, align ? { textAlign: align } : null]} numberOfLines={numberOfLines}>
        {main}
      </Text>
      <Text
        style={[style, { fontFamily: fonts.body, fontSize: 12, lineHeight: 15, letterSpacing: 0, textTransform: "none", opacity: 0.75 }, subStyle, align ? { textAlign: align } : null]}
        numberOfLines={1}
      >
        {pt}
      </Text>
    </View>
  );
}
