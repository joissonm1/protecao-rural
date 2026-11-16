import { StyleSheet, Text, View } from "react-native";
import { WifiOff } from "lucide-react-native";
import { colors, fonts } from "@/theme";
import { formatSavedAt } from "@/lib/dates";

/**
 * Estado offline (skill §9): "Sem ligação. Mostramos os dados de dd/mm às hh:mm."
 * `savedAt` = ISO da última cópia guardada; sem cópia mostra só "Sem ligação."
 */
export function OfflineBanner({ savedAt }: { savedAt?: string | null }) {
  const when = savedAt ? formatSavedAt(savedAt) : null;
  const text = when ? `Sem ligação. Mostramos os dados de ${when.day} às ${when.time}.` : "Sem ligação.";
  return (
    <View style={styles.bar} accessibilityRole="alert" accessibilityLiveRegion="polite">
      <WifiOff size={18} color={colors.text2} strokeWidth={1.75} />
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: colors.neutralBg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  text: { flex: 1, fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.text },
});
