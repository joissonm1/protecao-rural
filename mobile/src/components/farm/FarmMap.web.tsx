import { StyleSheet, Text, View } from "react-native";
import { MapPin } from "lucide-react-native";
import { colors, fonts } from "@/theme";
import type { FarmMapProps } from "./FarmMap";

/**
 * Versão web (só desenvolvimento): o react-native-maps não funciona no browser.
 * Mostra o ponto escolhido; a lavra marca-se com "Usar a minha localização" ou coordenadas à mão.
 */
export function FarmMap({ point, height }: FarmMapProps) {
  return (
    <View style={[styles.box, { height }]} accessibilityRole="image" accessibilityLabel="Mapa indisponível na versão web">
      <MapPin size={32} color={colors.secondary} strokeWidth={1.75} />
      <Text style={styles.title}>Mapa disponível só na app</Text>
      <Text style={styles.text}>
        {point ? "Ponto marcado pelas coordenadas." : "Use a sua localização ou escreva as coordenadas à mão."}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: "center", justifyContent: "center", gap: 8, padding: 24, backgroundColor: colors.successBg },
  title: { fontFamily: fonts.display, fontSize: 17, color: colors.secondary },
  text: { fontFamily: fonts.body, fontSize: 15, color: colors.text2, textAlign: "center" },
});
