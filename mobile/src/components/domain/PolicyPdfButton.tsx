import { useState } from "react";
import { Platform } from "react-native";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { FileDown } from "@/components/icons";
import type { ClientPolicy } from "@shared/types";
import { certificateHtml } from "@shared/lib/pdf/certificate";
import { API_MOCKING, useSession, usePolicyExplanation } from "@/api";
import { SITE_URL } from "@/api/config";
import { Alert, Button, type ButtonVariant } from "@/components/ui";
import { NOSSA_LOGO_DATA_URI } from "@/lib/nossa-logo";
import { formatAoPhone } from "@/lib/phone";
import { qrMatrix } from "@/lib/qr";
import { colors } from "@/theme";

/**
 * C5 · Certificado da apólice em PDF (decisão 166): o mesmo modelo da web (src/lib/pdf/certificate.ts), gerado no
 * telemóvel com o expo-print e aberto na partilha do sistema (guardar, enviar por WhatsApp…).
 */
export function PolicyPdfButton({ policy, label = "Descarregar apólice (PDF)", variant = "secondary" }: { policy: ClientPolicy; label?: string; variant?: ButtonVariant }) {
  const session = useSession();
  const explanation = usePolicyExplanation(policy.id);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setBusy(true);
    setError(null);
    try {
      const farmer = session?.farmer ?? null;
      const verifyUrl = `${SITE_URL}/verificar?apolice=${encodeURIComponent(policy.id)}`;
      const html = certificateHtml({
        policy,
        holder: { name: farmer?.name ?? "", phone: farmer ? `+244 ${formatAoPhone(farmer.phone)}` : null, document: farmer?.documentMasked ?? null },
        explanation: explanation.data ?? null,
        qr: qrMatrix(verifyUrl),
        verifyUrl,
        logoSrc: NOSSA_LOGO_DATA_URI,
        demo: API_MOCKING,
      });
      if (Platform.OS === "web") {
        await Print.printAsync({ html });
        return;
      }
      // A4 em pontos (595 × 842): o modelo já tem @page A4 sem margens.
      const { uri } = await Print.printToFileAsync({ html, width: 595, height: 842 });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: "application/pdf", UTI: "com.adobe.pdf", dialogTitle: `Apólice ${policy.id}` });
      } else {
        await Print.printAsync({ uri });
      }
    } catch {
      setError("Não foi possível criar o PDF. Tente de novo.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Button
        variant={variant}
        label={label}
        loadingLabel="A preparar o PDF…"
        loading={busy}
        onPress={run}
        icon={<FileDown size={20} color={variant === "primary" ? colors.surface : colors.primary} strokeWidth={1.75} />}
      />
      {error ? <Alert tone="error">{error}</Alert> : null}
    </>
  );
}
