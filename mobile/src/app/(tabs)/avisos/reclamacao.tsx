import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { MessageSquareCheck, ShieldOff } from "lucide-react-native";
import type { ComplaintReason } from "@shared/types";
import { hasCode, isApiClientError, useCreateComplaint, usePolicies } from "@/api";
import { Alert, ApiErrorAlert, Button, EmptyState, RadioCard, ScreenHeader, Skeleton, StateView, TextField } from "@/components/ui";
import { formatDateWat } from "@/lib/dates";
import { lossCause } from "@shared/lib/copy/direction";
import { colors, fonts, contentColumn } from "@/theme";

const REASONS: { id: ComplaintReason; label: string }[] = [
  { id: "PERDI_COLHEITA", label: "Perdi a colheita e não recebi" },
  { id: "RECEBI_MENOS", label: "Recebi menos do que esperava" },
  { id: "OUTRO", label: "Outro problema" },
];

/** C8 · Fazer uma reclamação (RN-84): caso para o Operador. Textos de C8-Reclamacao.dc.html. */
export default function Reclamacao() {
  const policies = usePolicies();
  const policy = policies.data?.[0];
  const create = useCreateComplaint();
  const [reason, setReason] = useState<ComplaintReason>("PERDI_COLHEITA");
  const [text, setText] = useState("");
  const textError = hasCode(create.error, "TEXTO_CURTO") && isApiClientError(create.error) ? create.error.message : null;

  if (create.data) {
    return (
      <View style={styles.root}>
        <ScreenHeader title="Fazer uma reclamação" back />
        <StateView
          icon={MessageSquareCheck}
          tone="success"
          title="Reclamação recebida"
          text={`A sua reclamação está em análise. Resposta até ${formatDateWat(create.data.answerBy)}.`}
          primary={{ label: "Voltar aos avisos", onPress: () => router.back() }}
        />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScreenHeader title="Fazer uma reclamação" back />
      {policies.isLoading ? (
        <View style={styles.body}>
          <Skeleton height={240} />
        </View>
      ) : !policy ? (
        <EmptyState icon={ShieldOff} title="Ainda não tem apólice" text="Só pode reclamar sobre uma apólice que já tem." />
      ) : (
        <ScrollView contentContainerStyle={[styles.body, contentColumn]} keyboardShouldPersistTaps="handled">
          <Text style={styles.lead}>{`Se perdeu a colheita ${lossCause(policy.direction)} e o seguro não pagou, conte-nos.`} Um técnico vai ver outras fontes de dados.</Text>

          <View accessibilityRole="radiogroup" accessibilityLabel="O que aconteceu?" style={styles.group}>
            <Text style={styles.fl}>O que aconteceu?</Text>
            {REASONS.map((r) => (
              <RadioCard key={r.id} label={r.label} selected={reason === r.id} onPress={() => setReason(r.id)} />
            ))}
          </View>

          <TextField
            label="Explique em poucas palavras"
            help="Pode também pedir ajuda à sua cooperativa."
            value={text}
            onChangeText={(t) => {
              setText(t);
              if (create.error) create.reset();
            }}
            error={textError}
            multiline
            textAlignVertical="top"
            style={styles.textarea}
          />

          <Alert tone="info">Resposta em até 10 dias. Vai receber um SMS com a decisão.</Alert>
          {create.error && !textError ? <ApiErrorAlert error={create.error} /> : null}

          <Button
            label="Enviar reclamação"
            loadingLabel="A enviar a reclamação…"
            loading={create.isPending}
            onPress={() => create.mutate({ policyId: policy.id, reason, text: text.trim() })}
          />
        </ScrollView>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  body: { padding: 20, gap: 18, paddingBottom: 32 },
  lead: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: colors.text },
  group: { gap: 10 },
  fl: { fontFamily: fonts.bodySemibold, fontSize: 14, color: colors.text },
  textarea: { minHeight: 120, paddingTop: 12, paddingBottom: 12, lineHeight: 22 },
});
