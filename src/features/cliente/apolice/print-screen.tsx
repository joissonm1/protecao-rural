"use client";
import { useMemo, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import { useClientPolicy, usePolicyExplanation } from "@/lib/api";
import { MOCKING_ENABLED } from "@/lib/api/config";
import { useSession } from "@/stores/session";
import { Button } from "@/components/ui/button-custom";
import { certificateHtml } from "@/lib/pdf/certificate";
import { qrMatrix } from "@/lib/pdf/qr";
import { ErrorAlert, formatPhone } from "../shared";

/**
 * C5 · Certificado da apólice (decisão 166): o mesmo modelo da app (src/lib/pdf/certificate.ts), mostrado numa
 * moldura do tamanho de uma folha A4. «Descarregar PDF» abre a impressão da moldura, com «Guardar como PDF».
 */
export function PrintScreen({ id }: { id: string }) {
  const policy = useClientPolicy(id);
  const explanation = usePolicyExplanation(id);
  const farmer = useSession((s) => s.farmer);
  const frame = useRef<HTMLIFrameElement>(null);
  const p = policy.data;

  const html = useMemo(() => {
    if (!p || typeof window === "undefined") return null;
    const verifyUrl = `${window.location.origin}/verificar?apolice=${encodeURIComponent(p.id)}`;
    return certificateHtml({
      policy: p,
      holder: {
        name: farmer?.name ?? "",
        phone: farmer ? `+244 ${formatPhone(farmer.phone)}` : null,
        document: farmer?.documentMasked ?? null,
      },
      explanation: explanation.data ?? null,
      qr: qrMatrix(verifyUrl),
      verifyUrl,
      logoSrc: `${window.location.origin}/assets/logo_nossa_corte.webp`,
      demo: MOCKING_ENABLED,
    });
  }, [p, farmer, explanation.data]);

  function download() {
    const w = frame.current?.contentWindow;
    if (!w) return;
    w.focus();
    w.print();
  }

  return (
    <div className="mx-auto w-full max-w-[880px] px-4 pt-4 pb-12">
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Link
          href={`/apolices/${encodeURIComponent(id)}`}
          className="inline-flex min-h-12 items-center gap-2 font-semibold"
        >
          <ArrowLeft className="size-5" aria-hidden />
          Voltar à apólice
        </Link>
        <Button className="ml-auto" onClick={download} disabled={!html}>
          <Download aria-hidden />
          Descarregar PDF
        </Button>
      </div>
      <p className="mb-4 text-small text-text-2">
        Na janela de impressão, escolha «Guardar como PDF».
      </p>
      <ErrorAlert error={policy.error} />
      {html ? (
        <div className="landing-rise overflow-auto rounded-card bg-surface-muted p-3 shadow-[0_24px_48px_-28px_rgba(20,48,87,.45)] sm:p-6">
          <iframe
            ref={frame}
            title={`Certificado da apólice ${id}`}
            srcDoc={html}
            width={794}
            height={1123}
            className="mx-auto block h-[1123px] w-[794px] max-w-none rounded-[6px] bg-white"
          />
        </div>
      ) : (
        <div className="aspect-[210/297] w-full animate-pulse rounded-card bg-primary-tint motion-reduce:animate-none" />
      )}
    </div>
  );
}
