import { useState } from "react";
import { Platform } from "react-native";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { File, Paths } from "expo-file-system";
import { FileDown } from "lucide-react-native";
import type { ClientPolicy, OfficialPdfLink } from "@shared/types";
import { API_MOCKING, get, useSession } from "@/api";
import { getToken } from "@/api/session";
import { Alert, Button, type ButtonVariant } from "@/components/ui";
import { policyHtml } from "@/lib/policy-pdf";
import { colors } from "@/theme";

/**
 * PDF oficial da apólice (o certificado que o backend emite, com a referência de emissão): descarrega-o
 * para a cache com o token da sessão e abre a partilha do sistema (guardar, enviar por WhatsApp…).
 * Com a API simulada não há backend: gera o PDF no telemóvel (expo-print), como antes.
 */
async function officialPdf(policyId: string): Promise<string> {
  const link = await get<OfficialPdfLink>(`/policies/${encodeURIComponent(policyId)}/pdf-link`);
  const token = await getToken();
  const file = new File(Paths.cache, link.filename);
  await File.downloadFileAsync(link.url, file, { headers: token ? { Authorization: `Bearer ${token}` } : {}, idempotent: true });
  // Um erro do servidor (sessão expirada, sem acesso) também chega como ficheiro: só aceita um PDF a sério.
  const head = new Uint8Array(await file.arrayBuffer()).slice(0, 4);
  if (String.fromCharCode(...head) !== "%PDF") throw new Error("not a pdf");
  return file.uri;
}

export function PolicyPdfButton({ policy, label = "Descarregar apólice (PDF)", variant = "secondary" }: { policy: ClientPolicy; label?: string; variant?: ButtonVariant }) {
  const session = useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setBusy(true);
    setError(null);
    try {
      if (!API_MOCKING && Platform.OS !== "web") {
        const uri = await officialPdf(policy.id);
        await Sharing.shareAsync(uri, { mimeType: "application/pdf", UTI: "com.adobe.pdf", dialogTitle: policy.id });
        return;
      }
      const html = policyHtml(policy, session?.farmer ?? null);
      if (Platform.OS === "web") {
        await Print.printAsync({ html });
      } else {
        const { uri } = await Print.printToFileAsync({ html });
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(uri, { mimeType: "application/pdf", UTI: "com.adobe.pdf", dialogTitle: policy.id });
        } else {
          await Print.printAsync({ uri });
        }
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
