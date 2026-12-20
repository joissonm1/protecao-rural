import { useState, type ComponentType } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { CircleX, CloudRain, type LucideProps, Satellite, Smartphone, TriangleAlert, Wallet, WalletCards } from "@/components/icons";
import type { ClientPolicy, PremiumPayment } from "@shared/types";
import { API_MOCKING, get, hasCode, isApiClientError, qk, queryClient, useAcceptQuote, usePayPremium, useQuote, useSession, useTerms } from "@/api";
import { DuplicatePolicyState, QuoteExpiredState, WindowClosedState } from "@/components/states/FlowStates";
import { Alert, ApiErrorAlert, Button, Card, Checkbox, ErrorState, RadioCard, ScreenHeader, Sheet, Skeleton, TextField } from "@/components/ui";
import { formatKzApp } from "@/lib/money";
import { formatAoPhone, isValidAoPhone, normalizeAoPhone, onlyDigits } from "@/lib/phone";
import { colors, fonts, contentColumn, useSideGutter } from "@/theme";

const ICONS: Record<string, ComponentType<LucideProps>> = {
  "o-que-paga": Wallet,
  "como-medimos": Satellite,
  "quando-recebe": Smartphone,
  "quando-nao-recebe": CircleX,
  "risco-de-base": TriangleAlert,
};

/** C4 · Condições do seguro + pagamento simulado (RN-20 a RN-22). Textos de C4-Adesao.dc.html e C-Estados. */
export default function Adesao() {
  const gutter = useSideGutter(); // iPad: botões do rodapé alinhados com a coluna
  const { quoteId } = useLocalSearchParams<{ quoteId: string }>();
  const session = useSession();
  const quote = useQuote(quoteId);
  const terms = useTerms();
  const accept = useAcceptQuote();
  const pay = usePayPremium();

  const [agreed, setAgreed] = useState(false);
  const [otherWallet, setOtherWallet] = useState(false);
  const [wallet, setWallet] = useState("");
  const [walletError, setWalletError] = useState<string | null>(null);
  const [policyId, setPolicyId] = useState<string | null>(null);
  const [payment, setPayment] = useState<PremiumPayment | null>(null);
  const [termsOpen, setTermsOpen] = useState(false);
  const [dupId, setDupId] = useState<string | null>(null);
  const [failure, setFailure] = useState<unknown>(null);

  const ownPhone = session?.farmer.phone ?? "";
  const walletPhone = otherWallet ? onlyDigits(wallet) : ownPhone;
  const busy = accept.isPending || pay.isPending;

  function payPolicy(id: string) {
    setPolicyId(id);
    pay.mutate(
      { policyId: id, method: "UNITEL_MONEY", walletPhone },
      {
        onSuccess: (r) => {
          setPayment(r);
          if (r.status === "CONFIRMADO") {
            router.replace({ pathname: "/inicio/adesao/[quoteId]/emitida", params: { quoteId, policyId: id, amount: String(r.amount) } });
          }
        },
        onError: (e) => {
          if (hasCode(e, "CARTEIRA_INVALIDA")) setWalletError(isApiClientError(e) ? e.message : null);
          else if (hasCode(e, "PREMIO_JA_PAGO")) router.replace("/apolice");
          else setFailure(e);
        },
      },
    );
  }

  function submit() {
    setFailure(null);
    setPayment(null);
    if (otherWallet && !isValidAoPhone(walletPhone)) {
      setWalletError("Escreva os 9 números da carteira, começando por 9.");
      return;
    }
    setWalletError(null);
    if (policyId) return payPolicy(policyId);
    if (!terms.data) return;
    accept.mutate(
      { quoteId, termsVersion: terms.data.version, basisRiskAccepted: agreed },
      {
        onSuccess: (policy) => payPolicy(policy.id),
        onError: async (e) => {
          if (isApiClientError(e) && e.code === "APOLICE_DUPLICADA") {
            // O backend real não devolve o id da apólice que já existe: procura-se na lista, pela lavra.
            let id = e.policyId;
            if (!id) {
              const farmId = quote.data?.farmId;
              const list = await queryClient
                .fetchQuery({ queryKey: qk.policies, queryFn: () => get<ClientPolicy[]>("/policies") })
                .catch(() => [] as ClientPolicy[]);
              id = list.find((x) => x.farm.id === farmId && x.status !== "ENCERRADA" && x.status !== "CANCELADA")?.id;
            }
            if (id) {
              // Apólice desta lavra ainda por pagar (ex.: "Pagar mais tarde"): paga-se essa.
              const existing = await queryClient
                .fetchQuery({ queryKey: qk.policy(id), queryFn: () => get<ClientPolicy>(`/policies/${encodeURIComponent(id!)}`) })
                .catch(() => null);
              if (existing?.status === "PENDENTE_PAGAMENTO") return payPolicy(existing.id);
              setDupId(id);
              return;
            }
          }
          setFailure(e);
        },
      },
    );
  }

  const err = failure ?? quote.error;
  if (dupId) return <Screen><DuplicatePolicyState policyId={dupId} /></Screen>;
  if (hasCode(err, "SIMULACAO_EXPIRADA")) return <Screen><QuoteExpiredState /></Screen>;
  if (hasCode(err, "JANELA_FECHADA")) return <Screen><WindowClosedState /></Screen>;
  if (payment?.status === "FALHADO") {
    return (
      <Screen>
        <ErrorState
          icon={WalletCards}
          title="O pagamento não foi feito"
          text="Não foi descontado nenhum dinheiro. Verifique o saldo do Unitel Money e tente de novo. A apólice só é emitida depois do pagamento."
          primary={{ label: "Tentar de novo", loadingLabel: "A pagar…", loading: pay.isPending, onPress: () => setPayment(null) }}
          secondary={{ label: "Pagar mais tarde", onPress: () => router.navigate("/apolice") }}
        >
          {payment.failureReason ? <Text style={styles.reason}>{payment.failureReason}</Text> : null}
        </ErrorState>
      </Screen>
    );
  }

  const q = quote.data;
  return (
    <View style={styles.root}>
      <ScreenHeader title="Condições do seguro" back />
      <ScrollView contentContainerStyle={[styles.body, contentColumn]}>
        <View style={styles.steps} accessible accessibilityLabel="Passo 2 de 3">
          <View style={[styles.step, styles.stepOn]} />
          <View style={[styles.step, styles.stepOn]} />
          <View style={styles.step} />
          <Text style={styles.stepText}>2 de 3</Text>
        </View>
        <Text style={styles.h2} accessibilityRole="header">
          Antes de aderir, leia com atenção
        </Text>

        {terms.data ? (
          <View style={styles.terms}>
            {terms.data.sections.map((s) => {
              const Icon = ICONS[s.id] ?? CloudRain;
              return (
                <View key={s.id} style={styles.term} accessible accessibilityLabel={`${s.title}. ${s.body}`}>
                  <View style={styles.termIcon}>
                    <Icon size={20} color={colors.primary} strokeWidth={1.75} />
                  </View>
                  <View style={styles.flex}>
                    <Text style={styles.termTitle}>{s.title}</Text>
                    <Text style={styles.termBody}>{s.body}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        ) : terms.error ? (
          <ApiErrorAlert error={terms.error} />
        ) : (
          <Skeleton height={260} />
        )}
        {terms.data ? (
          <Button variant="tertiary" size="sm" block={false} style={styles.link} label={`Ler as condições completas (${terms.data.version})`} onPress={() => setTermsOpen(true)} />
        ) : null}

        {q ? (
          <Card style={styles.summary}>
            <View style={styles.line}>
              <Text style={styles.muted}>Capital seguro</Text>
              <Text style={styles.strongNum}>{formatKzApp(q.capital)}</Text>
            </View>
            <View style={styles.line}>
              <Text style={styles.muted}>Parte do patrocinador</Text>
              <Text style={styles.num}>{formatKzApp(q.premium.sponsor)}</Text>
            </View>
            <View style={[styles.line, styles.totalLine]}>
              <Text style={styles.strong}>Você paga agora</Text>
              <Text style={styles.total}>{formatKzApp(q.premium.farmer)}</Text>
            </View>
          </Card>
        ) : quote.error ? (
          <ApiErrorAlert error={quote.error} />
        ) : (
          <Skeleton height={110} />
        )}

        <Checkbox label="Li e aceito as condições. Sei que o seguro paga pela chuva da estação da zona, não pelo que acontece na minha lavra." checked={agreed} onChange={setAgreed} />

        <View accessibilityRole="radiogroup" accessibilityLabel="Pagar com" style={styles.payWith}>
          <Text style={styles.fl}>Pagar com</Text>
          <RadioCard label={`Unitel Money · ${formatAoPhone(walletPhone || ownPhone)}`} selected onPress={() => undefined} />
          {otherWallet ? (
            <TextField
              label="Número da carteira Unitel Money"
              prefix="+244"
              value={formatAoPhone(wallet)}
              onChangeText={(t) => {
                setWallet(normalizeAoPhone(t));
                setWalletError(null);
              }}
              keyboardType="phone-pad"
              error={walletError}
              help={API_MOCKING ? "Na demonstração, um número a terminar em 000 simula falta de saldo." : undefined}
            />
          ) : (
            <Button variant="tertiary" size="sm" block={false} style={styles.link} label="Pagar com outro número" onPress={() => setOtherWallet(true)} />
          )}
        </View>

        {payment?.status === "PENDENTE" ? (
          <Alert tone="info">O pagamento está pendente. Avisamos por SMS quando for confirmado.</Alert>
        ) : null}
        {failure && !hasCode(failure, "CARTEIRA_INVALIDA") ? <ApiErrorAlert error={failure} /> : null}
      </ScrollView>

      <View style={[styles.footer, gutter ? { paddingHorizontal: 20 + gutter } : null]}>
        <Button
          label={q ? `Pagar ${formatKzApp(q.premium.farmer)} e aderir` : "Pagar e aderir"}
          loadingLabel={accept.isPending ? "A registar a adesão…" : "A pagar…"}
          loading={busy}
          disabled={!agreed || !q || !terms.data}
          onPress={submit}
        />
      </View>

      <Sheet visible={termsOpen} title={`Condições completas · ${terms.data?.version ?? ""}`} onClose={() => setTermsOpen(false)}>
        {terms.data?.sections.map((s) => (
          <View key={s.id} style={styles.fullTerm}>
            <Text style={styles.termTitle}>{s.title}</Text>
            <Text style={styles.termBodyFull}>{s.body}</Text>
          </View>
        ))}
        <Text style={styles.muted}>Ao aceitar, registamos a data, a hora e a versão destas condições.</Text>
      </Sheet>
    </View>
  );
}

function Screen({ children }: { children: React.ReactNode }) {
  return (
    <View style={styles.root}>
      <ScreenHeader title="Condições do seguro" back />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  body: { padding: 20, gap: 18, paddingBottom: 32 },
  steps: { flexDirection: "row", alignItems: "center", gap: 8 },
  step: { flex: 1, height: 4, borderRadius: 4, backgroundColor: colors.border },
  stepOn: { backgroundColor: colors.primary },
  stepText: { fontFamily: fonts.bodySemibold, fontSize: 12, color: colors.text2 },
  h2: { fontFamily: fonts.displayBold, fontSize: 22, lineHeight: 28, color: colors.text },
  terms: { gap: 14 },
  term: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  termIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: colors.primaryTint, alignItems: "center", justifyContent: "center" },
  flex: { flex: 1 },
  termTitle: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.text },
  termBody: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.text2, marginTop: 2 },
  termBodyFull: { fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: colors.text, marginTop: 2 },
  fullTerm: { gap: 2, paddingBottom: 6 },
  link: { alignSelf: "flex-start", paddingHorizontal: 0 },
  summary: { gap: 8 },
  line: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
  totalLine: { borderTopWidth: 1, borderTopColor: colors.borderSubtle, paddingTop: 8 },
  muted: { fontFamily: fonts.body, fontSize: 15, color: colors.text2 },
  strong: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.text },
  num: { fontFamily: fonts.body, fontSize: 15, color: colors.text, fontVariant: ["tabular-nums"] },
  strongNum: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.text, fontVariant: ["tabular-nums"] },
  total: { fontFamily: fonts.bodyBold, fontSize: 20, color: colors.primary, fontVariant: ["tabular-nums"] },
  fl: { fontFamily: fonts.bodySemibold, fontSize: 14, color: colors.text },
  payWith: { gap: 10 },
  reason: { fontFamily: fonts.body, fontSize: 14, color: colors.text2, textAlign: "center" },
  footer: { paddingTop: 12, paddingHorizontal: 20, paddingBottom: 16, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border },
});
