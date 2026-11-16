import { useState } from "react";
import { Platform } from "react-native";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { FileDown } from "lucide-react-native";
import type { ClientPolicy } from "@shared/types";
import { useSession } from "@/api";
import { Alert, Button, type ButtonVariant } from "@/components/ui";
import { policyHtml } from "@/lib/policy-pdf";
import { colors } from "@/theme";

/** "Descarregar apólice (PDF)": gera o PDF no telemóvel (expo-print) e abre a partilha (expo-sharing). */
export function PolicyPdfButton({ policy, label = "Descarregar apólice (PDF)", variant = "secondary" }: { policy: ClientPolicy; label?: string; variant?: ButtonVariant }) {
  const session = useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setBusy(true);
    setError(null);
    try {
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
