"use client";
import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";
import { useClientPolicy } from "@/lib/api";
import { formatDate, formatDateTime, formatKz, formatNumber } from "@/lib/format";
import { productHeading, triggerMax, triggerShort } from "@/lib/copy/direction";
import { useSession } from "@/stores/session";
import { BrandMark } from "@/components/shared/brand";
import { Button } from "@/components/ui/button-custom";
import { ErrorAlert, formatPhone, seasonOf } from "../shared";
import { provinciaOf } from "@/lib/geo/coverage";

/**
 * Versão para imprimir da apólice. "Descarregar PDF" = imprimir do navegador e "Guardar como PDF" (decisão 52)
 * até a API gerar o PDF. Em @media print a faixa, o cabeçalho e os separadores escondem-se.
 */
export function PrintScreen({ id }: { id: string }) {
  const policy = useClientPolicy(id);
  const farmer = useSession((s) => s.farmer);
  const p = policy.data;
  const rows: [string, string][] = p
    ? [
      ["Titular", farmer?.name ?? "n/d"],
      ["Documento", farmer?.documentMasked ?? "n/d"],
      ["Telefone", farmer ? `+244 ${formatPhone(farmer.phone)}` : "n/d"],
      ["Estado", p.status === "ACTIVA" ? "Activa" : p.status === "PENDENTE_PAGAMENTO" ? "Pendente pagamento" : p.status === "EM_ANALISE" ? "Em análise" : p.status === "CANCELADA" ? "Cancelada" : "Encerrada"],
      ["Campanha", seasonOf(p.windowStart)],
      ["Produto", `${productHeading(p.direction, p.crop)} · versão ${p.productVersion}`],
      ["Lavra", `${p.farm.municipio}, ${provinciaOf(p.farm.municipio)} · ${formatNumber(p.farm.areaHa, 2)} ha · ${formatNumber(p.farm.lat, 4)}, ${formatNumber(p.farm.lon, 4)} · píxel ${p.farm.pixel}`],
      ["Capital seguro", formatKz(p.capital)],
      ["Prémio total", formatKz(p.premium.total)],
      ["Parte do agricultor", `${formatKz(p.premium.farmer)} · ${p.premium.farmerPaid ? "paga" : "por pagar"}`],
      ["Parte do patrocinador", `${formatKz(p.premium.sponsor)} · ${p.premium.sponsorPaid ? "paga" : "a receber"}`],
      ["Cobertura", `${formatDate(p.windowStart)} a ${formatDate(p.windowEnd)}`],
      ["Limite", `${triggerShort(p.direction, p.triggerMm)}; ${triggerMax(p.direction, p.exitMm)}.`],
      ["Fontes de dados", `${p.primarySource}, confirmado com ${p.confirmationSource}`],
      ["Emitida em", p.issuedAt ? formatDateTime(p.issuedAt) : "n/d"],
      ["Condições aceites", p.acceptance ? `${formatDateTime(p.acceptance.at)} · versão ${p.acceptance.termsVersion}` : "n/d"],
    ]
    : [];
  return (
    <div className="mx-auto w-full max-w-[760px] px-4 pt-4 pb-12 print:max-w-none print:p-0">
      <div className="mb-6 flex flex-wrap items-center gap-3 print:hidden">
        <Link href={`/apolices/${id}`} className="inline-flex min-h-12 items-center gap-2 font-semibold">
          <ArrowLeft className="size-5" aria-hidden />
          Voltar à apólice
        </Link>
        <Button className="ml-auto" onClick={() => window.print()} disabled={!p}>
          <Printer aria-hidden />
          Imprimir ou guardar em PDF
        </Button>
      </div>
      <ErrorAlert error={policy.error} />
      {p ? (
        <article className="flex flex-col gap-6 rounded-[24px] bg-surface-muted p-8 print:border-0 print:p-0">
          <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
            <BrandMark />
            <div className="text-right">
              <div className="label-caps">Apólice</div>
              <h1 className="font-display text-[24px] font-extrabold text-primary tabular">{p.id}</h1>
            </div>
          </header>
          <dl className="grid grid-cols-[minmax(0,180px)_1fr] gap-x-6 gap-y-3 text-[15px]">
            {rows.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="font-semibold text-text-2">{k}</dt>
                <dd className="m-0 tabular">{v}</dd>
              </div>
            ))}
          </dl>
          <section className="flex flex-col gap-2 text-[15px] leading-normal">
            <h2 className="text-section font-bold">Quando não recebe</h2>
            <p>
              Se chover {p.triggerMm} mm ou mais. Pragas, doenças, cheias, roubo e gado não estão cobertos. O seguro mede a chuva da zona,
              não a da lavra. Se perder a colheita e não receber, pode reclamar e o caso é analisado.
            </p>
          </section>
          <p className="border-t border-border pt-4 text-small text-text-2">
            Dados fictícios de demonstração · Hackathon NOSSA Seguros · ITEL 2026 · Protótipo.
          </p>
        </article>
      ) : (
        <div className="h-96 animate-pulse rounded-card bg-primary-tint" />
      )}
    </div>
  );
}
