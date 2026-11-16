import { StyleSheet, View, type ViewProps } from "react-native";
import { colors, radius } from "@/theme";

/** Cartão: superfície branca, borda, raio 12. Sem sombra (só camadas levam sombra). */
export function Card({ style, padded = true, ...rest }: ViewProps & { padded?: boolean }) {
  return <View style={[styles.card, padded && styles.padded, style]} {...rest} />;
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: radius.card },
  padded: { padding: 16 },
});
