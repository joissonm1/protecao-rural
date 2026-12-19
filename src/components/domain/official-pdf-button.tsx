"use client";
import { useState } from "react";
import Link from "next/link";
import { Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button-custom";
import { ApiRequestError, downloadOfficialPdf } from "@/lib/api";
import { MOCKING_ENABLED } from "@/lib/api/config";
import { cn } from "@/lib/utils";

/**
 * PDF oficial da apólice: o certificado emitido pelo backend (com a referência de emissão), igual para o
 * agricultor (C5, apólice emitida) e para o gestor (G4). Com a API simulada (MSW, testes) não há backend:
 * abre a página de impressão do front. `showRule`: o portal também vê a regra do erro (regra 8).
 */
export function OfficialPdfButton({
  policyId,
  label = "Descarregar apólice (PDF)",
  variant = "secondary",
  size = "md",
  showRule = false,
  className,
}: {
  policyId: string;
  label?: string;
  variant?: "primary" | "secondary" | "tertiary";
  size?: "md" | "sm";
  showRule?: boolean;
  className?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Cliente (C5, emitida): o certificado do front, com a identidade da NOSSA (decisão 166). O portal (G4) continua
  // com o PDF do backend.
  if (MOCKING_ENABLED || !showRule) {
    return (
      <Button asChild variant={variant} size={size} className={className}>
        <Link href={`/apolices/${policyId}/imprimir`}>
          <Download aria-hidden />
          {label}
        </Link>
      </Button>
    );
  }

  async function run() {
    setBusy(true);
    setError(null);
    try {
      await downloadOfficialPdf(policyId);
    } catch (e) {
      const body = e instanceof ApiRequestError ? e.body : null;
      const msg = body?.message ?? "Não foi possível obter o PDF. Tente de novo.";
      setError(showRule && body?.rule ? `${msg} (${body.rule})` : msg);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Button type="button" variant={variant} size={size} onClick={run} disabled={busy} aria-busy={busy} className="w-full">
        {busy ? <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden /> : <Download aria-hidden />}
        {busy ? "A preparar o PDF…" : label}
      </Button>
      {error ? (
        <p role="alert" className="text-sm text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}
