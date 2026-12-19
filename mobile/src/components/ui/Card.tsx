import { StyleSheet, View, type ViewProps } from "react-native";
import { colors, radius } from "@/theme";

/** Cartão (decisão 145): areia elevada, sem borda nem sombra, raio 24, enchimento 20. Separa-se pela cor, não por linhas. */
export function Card({ style, padded = true, ...rest }: ViewProps & { padded?: boolean }) {
  return <View style={[styles.card, padded && styles.padded, style]} {...rest} />;
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.md },
  padded: { padding: 20 },
});
