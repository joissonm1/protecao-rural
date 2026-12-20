import type { PremiumBreakdown } from "@/types";
import { formatKz, formatNumber } from "@/lib/format";

/**
 * «Como se calcula o prémio» (Anexo A.3, RN-89): a segunda camada da simulação, fechada por omissão. Os números vêm
 * todos da API (`premiumBreakdown`); aqui só se mostram. Sem «limiar», «indicador», «sinistro» nem «evento».
 */
export function PremiumBreakdownBlock({ breakdown: b, capital }: { breakdown: PremiumBreakdown; capital: number }) {
  const pct = (v: number) => `${formatNumber(v, 2)}%`;
  const rows: { label: string; value: string }[] = [
    { label: "Perda média por ano", value: `${pct(b.expectedLossPct)} do capital` },
    ...(b.sigmaPct !== undefined ? [{ label: "Variação entre anos", value: pct(b.sigmaPct) }] : []),
    { label: "Prémio puro", value: formatKz(b.pure) },
    ...(b.risk !== undefined ? [{ label: "Com margem para anos maus", value: formatKz(b.risk) }] : []),
    ...(b.expensesPct !== undefined ? [{ label: "Custos da seguradora", value: pct(b.expensesPct) }] : []),
    ...(b.taxes !== undefined && b.taxes > 0 ? [{ label: "Impostos", value: formatKz(b.taxes) }] : []),
    { label: "Prémio total", value: formatKz(b.total) },
    { label: "Taxa", value: `${pct(b.commercialRatePct)} de ${formatKz(capital)}` },
  ];
  return (
    <details className="group rounded-control border border-border bg-surface">
      <summary className="flex min-h-12 cursor-pointer items-center px-3.5 text-sm font-semibold text-info">Como se calcula o prémio</summary>
      <div className="flex flex-col gap-2.5 border-t border-border px-3.5 py-3">
        <dl className="flex flex-col gap-1.5 text-sm">
          {rows.map((r) => (
            <div key={r.label} className="flex items-baseline justify-between gap-4">
              <dt className="shrink-0 text-text-2">{r.label}</dt>
              <dd className="tabular min-w-0 text-right font-semibold">{r.value}</dd>
            </div>
          ))}
        </dl>
        <p className="text-caption text-text-2">
          {b.seriesYears ? `Calculado com ${b.seriesYears} anos de chuva${b.seriesFilledBySatellite ? ", completados com satélite" : ""}. ` : ""}
          {b.paramsVersion ? `Tarifa ${b.paramsVersion}.` : ""}
        </p>
      </div>
    </details>
  );
}
