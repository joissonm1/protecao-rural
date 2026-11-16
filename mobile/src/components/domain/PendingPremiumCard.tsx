import { StyleSheet, Text, View } from "react-native";
import type { ClientPolicy } from "@shared/types";
import { usePayPremium, useSession } from "@/api";
import { Alert, ApiErrorAlert, Button, Card } from "@/components/ui";
import { formatKzApp } from "@/lib/money";
import { formatAoPhone } from "@/lib/phone";
import { colors, fonts } from "@/theme";

/** Apólice PENDENTE_PAGAMENTO (C5): pagar a parte do agricultor (RN-21) com a carteira do telefone da conta. */
export function PendingPremiumCard({ policy }: { policy: ClientPolicy }) {
  const session = useSession();
  const pay = usePayPremium();
  const phone = session?.farmer.phone ?? "";
  const failed = pay.data?.status === "FALHADO";
  return (
    <Card style={styles.card}>
      <Alert tone="warn">Falta pagar a sua parte do prémio. A apólice só é emitida depois do pagamento.</Alert>
      <Text style={styles.text}>Unitel Money · {formatAoPhone(phone)}</Text>
      {failed ? (
        <Alert tone="error" title="O pagamento não foi feito.">
          {pay.data?.failureReason ?? "Não foi descontado nenhum dinheiro. Verifique o saldo do Unitel Money e tente de novo."}
        </Alert>
      ) : null}
      {pay.error ? <ApiErrorAlert error={pay.error} /> : null}
      <View>
        <Button
          label={failed ? "Tentar de novo" : `Pagar ${formatKzApp(policy.premium.farmer)}`}
          loadingLabel="A pagar…"
          loading={pay.isPending}
          onPress={() => pay.mutate({ policyId: policy.id, method: "UNITEL_MONEY", walletPhone: phone })}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: 12 },
  text: { fontFamily: fonts.bodySemibold, fontSize: 16, color: colors.text, fontVariant: ["tabular-nums"] },
});
