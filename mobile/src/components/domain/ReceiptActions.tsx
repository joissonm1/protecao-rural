import { useState } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import * as Sharing from "expo-sharing";
import { File, Paths } from "expo-file-system";
import { useMutation } from "@tanstack/react-query";
import { CircleCheck, CircleX, Share2, ShieldCheck } from "@/components/icons";
import type { ReceiptCheck, VerificationReceipt } from "@shared/types";
import { post } from "@/api";
import { Button } from "@/components/ui";
import { formatKzApp } from "@/lib/money";
import { colors, fonts, radius } from "@/theme";

/**
 * C7 · Recibo verificável (RN-96) na app, como na web (decisão 167): «Verificar recibo» pede ao servidor que refaça
 * a conta e confira o selo (`POST /public/verify-receipt`, a mesma rota da página /verificar); «Partilhar recibo»
 * envia o ficheiro .json (WhatsApp, e-mail…) para qualquer pessoa o conferir em /verificar. A app não calcula nada.
 */
export function ReceiptActions({ receipt }: { receipt: VerificationReceipt }) {
  const verify = useMutation({ mutationFn: () => post<ReceiptCheck>("/public/verify-receipt", receipt) });
  const [shareError, setShareError] = useState(false);
  const check = verify.data;
  const ok = check ? check.hashValid && check.mathValid : false;

  async function share() {
    setShareError(false);
    try {
      const policy = typeof receipt.policyNumber === "string" ? receipt.policyNumber : "apolice";
      const file = new File(Paths.cache, `recibo-${policy}.json`);
      if (file.exists) file.delete();
      file.create();
      file.write(JSON.stringify(receipt, null, 2));
      if (Platform.OS !== "web" && (await Sharing.isAvailableAsync())) {
        await Sharing.shareAsync(file.uri, { mimeType: "application/json", UTI: "public.json", dialogTitle: "Recibo do pagamento" });
      }
    } catch {
      setShareError(true);
    }
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.lead}>Este pagamento tem um recibo com selo digital. Qualquer pessoa o pode conferir.</Text>
      <View style={styles.row}>
        <View style={styles.flex}>
          <Button
            variant="secondary"
            size="sm"
            label="Verificar recibo"
            loadingLabel="A verificar…"
            loading={verify.isPending}
            onPress={() => verify.mutate()}
            icon={<ShieldCheck size={18} color={colors.primary} strokeWidth={1.75} />}
          />
        </View>
        <View style={styles.flex}>
          <Button
            variant="tertiary"
            size="sm"
            label="Partilhar recibo"
            onPress={share}
            icon={<Share2 size={18} color={colors.primary} strokeWidth={1.75} />}
          />
        </View>
      </View>

      {check ? (
        <View style={[styles.result, ok ? styles.ok : styles.bad]} accessibilityLiveRegion="polite" accessible>
          {ok ? <CircleCheck size={22} color={colors.primary} strokeWidth={1.75} /> : <CircleX size={22} color={colors.error} strokeWidth={1.75} />}
          <View style={styles.flex}>
            <Text style={[styles.resultTitle, { color: ok ? colors.primary : colors.error }]}>
              {ok ? "Recibo confirmado" : "O recibo não confere"}
            </Text>
            <Text style={styles.resultText}>
              {check.hashValid ? "O selo confere: ninguém o alterou." : "O selo não confere: o recibo foi alterado."}{" "}
              {check.mathValid
                ? `A conta refeita dá ${formatKzApp(check.recomputedIndemnityKz)}.`
                : `A conta refeita dá ${formatKzApp(check.recomputedIndemnityKz)}, uma diferença de ${formatKzApp(check.discrepancyKz)}.`}
            </Text>
          </View>
        </View>
      ) : null}
      {verify.isError ? <Text style={styles.err}>Não foi possível verificar agora. Tente de novo.</Text> : null}
      {shareError ? <Text style={styles.err}>Não foi possível partilhar o recibo.</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10, paddingTop: 4 },
  lead: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.text2 },
  row: { flexDirection: "row", gap: 10 },
  flex: { flex: 1 },
  result: { flexDirection: "row", gap: 10, padding: 12, borderRadius: radius.card, alignItems: "flex-start" },
  ok: { backgroundColor: colors.primaryTint },
  bad: { backgroundColor: colors.errorBg },
  resultTitle: { fontFamily: fonts.bodyBold, fontSize: 15 },
  resultText: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.text },
  err: { fontFamily: fonts.body, fontSize: 14, color: colors.error },
});
