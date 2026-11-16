import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import Svg, { Defs, Pattern, Rect } from "react-native-svg";
import { TriangleAlert } from "lucide-react-native";
import { colors, fonts } from "@/theme";

/**
 * Faixa listrada âmbar "SIMULADO" (skill §8, RN-37). Toque abre o menu de demonstração.
 * Mostrar sempre que a app usa dados simulados.
 */
export function DemoBand({ label = "Simulado · Valores de demonstração", onPress }: { label?: string; onPress?: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}. Abrir o menu de demonstração`}
      onPress={onPress ?? (() => router.push("/demo"))}
      style={styles.band}
    >
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" accessible={false}>
        <Defs>
          <Pattern id="stripes" patternUnits="userSpaceOnUse" width={17} height={17} patternTransform="rotate(45)">
            <Rect width={17} height={17} fill={colors.warningBg} />
            <Rect width={8.5} height={17} fill={colors.warningStripe} />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#stripes)" />
      </Svg>
      <View style={styles.row}>
        <TriangleAlert size={14} color={colors.warningFg} strokeWidth={1.75} />
        <Text style={styles.text}>{label}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  band: { minHeight: 32, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  text: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    letterSpacing: 0.96,
    textTransform: "uppercase",
    color: colors.warningFg,
  },
});
