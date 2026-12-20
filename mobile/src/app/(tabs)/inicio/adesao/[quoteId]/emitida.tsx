import { ScrollView, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { ShieldCheck } from "@/components/icons";
import { usePolicy } from "@/api";
import { PolicyPdfButton } from "@/components/domain/PolicyPdfButton";
import { ApiErrorAlert, Badge, Button, Card, FadeIn, Skeleton, StatusBadge } from "@/components/ui";
import { formatDayMonthLong, formatDayMonthShort } from "@/lib/dates";
import { formatKzApp } from "@/lib/money";
import { colors, fonts, motion, contentColumn } from "@/theme";
import { useTopInset } from "@/components/shell/insets";

/** C4b · A sua lavra está protegida. Textos de C4b-ApoliceEmitida.dc.html. */
export default function Emitida() {
  const top = useTopInset();
  const { policyId, amount } = useLocalSearchParams<{ policyId: string; amount?: string }>();
  const policy = usePolicy(policyId);
  const p = policy.data;
  const paid = amount ? Number(amount) : p?.premium.farmer;

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={[styles.body, { paddingTop: 28 + top }, contentColumn]}>
        {/* Momento de sucesso: o escudo aparece a crescer e o resto entra em sequência. */}
        <FadeIn variant="pop">
          <View style={styles.circle}>
            <ShieldCheck size={40} color={colors.success} strokeWidth={1.75} />
          </View>
        </FadeIn>
        <FadeIn delay={motion.stagger * 2} style={styles.copy}>
          <Text style={styles.h2} accessibilityRole="header">
            A sua lavra está protegida
          </Text>
          <Text style={styles.lead}>
            Pagamento de <Text style={styles.strong}>{paid !== undefined ? formatKzApp(paid) : "…"}</Text> recebido. Enviámos um SMS com o número da apólice.
          </Text>
        </FadeIn>
        {p ? (
          <FadeIn delay={motion.stagger * 3} style={styles.stretch}>
          <Card style={styles.card}>
            <Text style={styles.caps}>Apólice</Text>
            <Text style={styles.number} selectable>
              {p.id}
            </Text>
            <View style={styles.badges}>
              <StatusBadge kind="policy" status={p.status} />
              <Badge label={`Cobertura ${formatDayMonthShort(p.windowStart)} – ${formatDayMonthShort(p.windowEnd)}`} tone="neu" />
            </View>
          </Card>
          </FadeIn>
        ) : policy.error ? (
          <ApiErrorAlert error={policy.error} />
        ) : (
          <Skeleton height={110} />
        )}
        {p ? (
          <Text style={styles.small}>A {formatDayMonthLong(p.windowStart)} começa a sua época: a partir daí a chuva da sua zona conta para o seguro. Avisamos por SMS.</Text>
        ) : null}
      </ScrollView>
      <FadeIn delay={motion.stagger * 4} style={[styles.footer, contentColumn]}>
        <Button label="Ver a minha apólice" onPress={() => router.navigate("/apolice")} />
        {p ? <PolicyPdfButton policy={p} label="Descarregar PDF" variant="tertiary" /> : null}
      </FadeIn>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  body: { flexGrow: 1, alignItems: "center", justifyContent: "center", padding: 28, gap: 16 },
  circle: { width: 88, height: 88, borderRadius: 44, backgroundColor: colors.successBg, alignItems: "center", justifyContent: "center" },
  copy: { alignSelf: "stretch", gap: 16 },
  stretch: { alignSelf: "stretch" },
  h2: { fontFamily: fonts.displayBold, fontSize: 26, lineHeight: 32, color: colors.text, textAlign: "center" },
  lead: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: colors.text2, textAlign: "center" },
  strong: { fontFamily: fonts.bodyBold, color: colors.text, fontVariant: ["tabular-nums"] },
  card: { alignSelf: "stretch", gap: 8 },
  caps: { fontFamily: fonts.bodySemibold, fontSize: 12, letterSpacing: 0.72, textTransform: "uppercase", color: colors.text2 },
  number: { fontFamily: fonts.displayBold, fontSize: 20, color: colors.primary, fontVariant: ["tabular-nums"] },
  badges: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  small: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.text2, textAlign: "center" },
  footer: { padding: 24, paddingTop: 12, gap: 10 },
});
