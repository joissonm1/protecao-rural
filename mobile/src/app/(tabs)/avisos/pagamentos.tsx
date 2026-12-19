import { ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { Wallet } from "@/components/icons";
import type { ClientPolicy } from "@shared/types";
import { useClaims, usePolicies } from "@/api";
import { ReceiptActions } from "@/components/domain/ReceiptActions";
import { ApiErrorAlert, Badge, Card, EmptyState, Reveal, ScreenHeader, Skeleton, StatusBadge } from "@/components/ui";
import { formatDateWat, formatDayMonthLong, seasonLabel } from "@/lib/dates";
import { formatKzApp } from "@/lib/money";
import { colors, fonts, radius, contentColumn } from "@/theme";

/**
 * C7 · Pagamentos: o que pagou (prémio, parte do agricultor e do patrocinador) e o que recebe
 * (indemnização, com estado e referência), por apólice (decisão 97). GET /policies e GET /policies/{id}/claims.
 */
export default function Pagamentos() {
  const policies = usePolicies();
  const list = policies.data ?? [];
  const p = list[0];

  return (
    <View style={styles.root}>
      <ScreenHeader title="Pagamentos" back />
      {policies.isLoading ? (
        <View style={styles.body}>
          <Skeleton height={160} rounded={radius.card} />
        </View>
      ) : !p ? (
        policies.error ? (
          <View style={styles.body}>
            <ApiErrorAlert error={policies.error} />
          </View>
        ) : (
          <EmptyState
            icon={Wallet}
            title="Ainda não há pagamentos"
            text="Os pagamentos do prémio e da indemnização aparecem aqui."
            primary={{ label: "Simular o seguro", onPress: () => router.navigate("/inicio/simular") }}
          />
        )
      ) : (
        <ScrollView contentContainerStyle={[styles.body, contentColumn]}>
          {list.map((x) => (
            <PolicyPayments key={x.id} policy={x} />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

function PolicyPayments({ policy: p }: { policy: ClientPolicy }) {
  const claims = useClaims(p.status === "ACTIVA" || p.status === "ENCERRADA" ? p.id : undefined);
  const claim = claims.data?.[0];
  return (
    <>
      <Reveal index={0}>
      <Card style={styles.card}>
        <Text style={styles.caps}>Prémio · apólice {p.id}</Text>
        <Line label="A sua parte" value={formatKzApp(p.premium.farmer)}>
          <StatusBadge kind="payment" status={p.premium.farmerPaid ? "CONFIRMADO" : "PENDENTE"} />
        </Line>
        <Line label="Parte do patrocinador" value={formatKzApp(p.premium.sponsor)}>
          {p.premium.sponsorPaid ? <StatusBadge kind="payment" status="CONFIRMADO" /> : <Badge label="A receber" tone="gray" />}
        </Line>
        <Line label="Prémio total" value={formatKzApp(p.premium.total)} />
      </Card>
      </Reveal>

      <Reveal index={1}>
      <Card style={styles.card}>
        <Text style={styles.caps}>Indemnização {seasonLabel(p.windowStart)}</Text>
        {claims.isLoading ? (
          <Skeleton height={60} />
        ) : !claim ? (
          <Text style={styles.text}>Ainda não há resultado. O resultado sai depois de {formatDayMonthLong(p.windowEnd)}.</Text>
        ) : (
          <>
            <Line label="Resultado" value={claim.amount ? formatKzApp(claim.amount) : "0 Kz"}>
              <StatusBadge kind="claim" status={claim.status} />
            </Line>
            {claim.payment ? (
              <>
                <Line label="Pagamento" value="Unitel Money">
                  <StatusBadge kind="payment" status={claim.payment.status} />
                </Line>
                {claim.payment.reference ? <Line label="Referência" value={claim.payment.reference} /> : null}
                {claim.payment.at ? <Line label="Data" value={formatDateWat(claim.payment.at)} /> : null}
              </>
            ) : null}
            {claim.receipt ? <ReceiptActions receipt={claim.receipt} /> : null}
          </>
        )}
      </Card>
      </Reveal>
    </>
  );
}

function Line({ label, value, children }: { label: string; value: string; children?: React.ReactNode }) {
  return (
    <View style={styles.line} accessible accessibilityLabel={`${label}: ${value}`}>
      <View style={styles.flex}>
        <Text style={styles.muted}>{label}</Text>
        <Text style={styles.value}>{value}</Text>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  body: { padding: 20, gap: 16 },
  card: { gap: 12 },
  caps: { fontFamily: fonts.bodySemibold, fontSize: 12, letterSpacing: 0.72, textTransform: "uppercase", color: colors.text2 },
  line: { flexDirection: "row", alignItems: "center", gap: 10, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: colors.borderSubtle },
  flex: { flex: 1 },
  muted: { fontFamily: fonts.body, fontSize: 14, color: colors.text2 },
  value: { fontFamily: fonts.bodyBold, fontSize: 17, color: colors.text, fontVariant: ["tabular-nums"] },
  text: { fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: colors.text },
});
