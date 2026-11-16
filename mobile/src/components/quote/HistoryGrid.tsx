import { StyleSheet, Text, View } from "react-native";
import type { ActiveProduct } from "@shared/types";
import { colors, fonts } from "@/theme";

/** "Nos anos passados" (C3): uma barra por época, a cor warning as que teriam pago. Tudo de `history`. */
export function HistoryGrid({ history, source }: { history: ActiveProduct["history"]; source: string }) {
  const seasons = [...history.seasons].sort((a, b) => a.season.localeCompare(b.season));
  const paid = seasons.filter((s) => s.wouldPay);
  const examples = paid.slice(-2);
  const first = seasons[0]?.season.slice(0, 4);
  const fmt = (mm: number) => `${Math.round(mm)} mm`;
  return (
    <View style={styles.wrap}>
      <Text style={styles.lead}>
        Em{" "}
        <Text style={styles.strong}>
          {history.paidYears} dos últimos {history.totalYears} anos
        </Text>{" "}
        este seguro teria pago.
      </Text>
      <View style={styles.grid} accessible accessibilityRole="image" accessibilityLabel={`${history.totalYears} anos, ${history.paidYears} com pagamento`}>
        {seasons.map((s) => (
          <View key={s.season} style={[styles.bar, { backgroundColor: s.wouldPay ? colors.warning : colors.primaryTint }]} />
        ))}
      </View>
      {examples.length ? (
        <Text style={styles.note}>
          {`Exemplos: ${examples.map((s) => `${s.season} (${fmt(s.rainMm)})`).join(" e ")}. Dados de satélite ${source.split(" ")[0]}${first ? ` desde ${first}` : ""}.`}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 12 },
  lead: { fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: colors.text },
  strong: { fontFamily: fonts.bodyBold },
  grid: { flexDirection: "row", flexWrap: "wrap", columnGap: "0.85%", rowGap: 3 },
  bar: { width: "3.7%", height: 18, borderRadius: 3 },
  note: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.text2 },
});
