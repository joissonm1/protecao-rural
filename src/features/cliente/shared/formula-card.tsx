"use client";
import { useState } from "react";
import { Calculator, CloudRain } from "lucide-react";
import type { PayoutRow, ProductDirection } from "@/types";
import { formatInt, formatNumber } from "@/lib/format";
import { payoutAt, previewTable, type PremiumPreview } from "@/lib/sim/preview";
import { PayoutTable } from "./payout-table";

const pct = (v: number, d = 2) => `${formatNumber(v, d)}%`;
const kz = (v: number) => `${formatInt(v)} Kz`;

/** Uma linha da conta: o passo em palavras simples, a fórmula com os números e o resultado. */
function Step({ n, title, words, formula, result }: { n: number; title: string; words: string; formula: string; result: string }) {
  return (
    <li className="flex gap-3">
      <span aria-hidden className="tabular flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
        {n}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-semibold">{title}</span>
        <span className="text-sm text-text-2">{words}</span>
        <span className="tabular flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
          <code className="font-mono text-[13px] text-text-2">{formula}</code>
          <strong className="text-text">{result}</strong>
        </span>
      </div>
    </li>
  );
}

/**
 * C3 · «Como se faz a conta» (decisão 201): o prémio passo a passo e o simulador «E se chover…», com os números do
 * agricultor e a mesma fórmula da API (Anexo A.3 e a tabela de pagamentos). Muda em tempo real com o capital.
 * Linguagem simples primeiro, fórmula ao lado (RN-89); sem «limiar», «indicador», «sinistro» nem «evento».
 */
export function FormulaCard({
  preview: p,
  table,
  baseCapital,
  direction,
  normalMm,
  station,
  seriesYears,
}: {
  preview: PremiumPreview;
  /** Tabela da última cotação da API (os Kz das linhas são para `baseCapital`). */
  table: PayoutRow[];
  baseCapital: number;
  direction: ProductDirection;
  normalMm?: number;
  station?: string;
  seriesYears?: number;
}) {
  const dry = direction !== "EXCESSO";
  const T = table[0]?.rainMm ?? 0;
  const top = Math.ceil(Math.max(normalMm ?? 0, T) * 1.3);
  const [rain, setRain] = useState(() => Math.round(normalMm ?? T));
  const hit = payoutAt(table, baseCapital, p.capital, rain, dry);
  const C = kz(p.capital);
  const scaled = previewTable(table, baseCapital, p.capital);

  return (
    <section aria-label="Como se faz a conta" className="flex flex-col gap-5 rounded-card bg-surface-muted p-4">
      <div className="flex items-center gap-2">
        <Calculator className="size-5 text-primary" aria-hidden />
        <h2 className="font-display text-section font-bold">Como se faz a conta</h2>
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="label-caps">1. O prémio, para {C}</h3>
        <ol className="m-0 flex list-none flex-col gap-3.5 p-0">
          <Step
            n={1}
            title="Quanto o seguro pagou em média"
            words={`Olhámos para ${seriesYears ? `${seriesYears} anos` : "os anos passados"} de chuva${station ? ` na estação ${station}` : ""}. Em média, o seguro teria pago ${pct(p.expectedLossPct)} do capital por ano.`}
            formula={`${C} × ${pct(p.expectedLossPct)}`}
            result={kz(p.pure)}
          />
          {p.sigmaPct > 0 ? (
            <Step
              n={2}
              title="Margem para os anos maus"
              words={`A chuva muda de ano para ano (variação de ${pct(p.sigmaPct)}). Junta-se uma parte dessa variação (${formatNumber(p.lambda, 2)}) para haver dinheiro nos anos de pagamento.`}
              formula={`${C} × (${pct(p.expectedLossPct)} + ${formatNumber(p.lambda, 2)} × ${pct(p.sigmaPct)})`}
              result={kz(p.risk)}
            />
          ) : null}
          {p.expensesPct > 0 ? (
            <Step
              n={3}
              title="Custos da seguradora"
              words={`Gestão, distribuição e margem somam ${pct(p.expensesPct, 0)} do prémio.`}
              formula={`${kz(p.risk)} ÷ (1 − ${pct(p.expensesPct, 0)})`}
              result={kz(p.commercial)}
            />
          ) : null}
          {p.taxes > 0 ? (
            <Step n={4} title="Impostos" words={`${pct(p.taxesPct)} sobre o valor anterior.`} formula={`${kz(p.commercial)} × ${pct(p.taxesPct)}`} result={kz(p.taxes)} />
          ) : null}
          <Step
            n={p.taxes > 0 ? 5 : 4}
            title="Quem paga o prémio"
            words={`O patrocinador paga ${pct(p.subsidyPct, 0)} do prémio de ${kz(p.total)}; o resto é a sua parte.`}
            formula={`${kz(p.total)} − ${kz(p.total)} × ${pct(p.subsidyPct, 0)}`}
            result={`${kz(p.farmer)} você`}
          />
        </ol>
        {p.minPremiumApplied ? <p className="text-caption text-text-2">Aplica-se o prémio mínimo do seguro.</p> : null}
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="label-caps flex items-center gap-1.5">
          <CloudRain className="size-4" aria-hidden /> 2. E se chover…?
        </h3>
        <label htmlFor="chuva-teste" className="text-sm">
          Mexa na barra para ver quanto recebe com {C} de capital.
        </label>
        <input
          id="chuva-teste"
          type="range"
          min={0}
          max={top}
          step={1}
          value={rain}
          onChange={(e) => setRain(Number(e.target.value))}
          aria-valuetext={`${rain} mm`}
          className="h-12 w-full cursor-pointer accent-[var(--color-primary)]"
        />
        <div aria-live="polite" className="tabular flex flex-col gap-1 rounded-control bg-surface p-3.5">
          <span className="text-sm text-text-2">
            Se chover <strong className="text-text">{formatInt(rain)} mm</strong>
            {normalMm ? ` (${formatNumber((rain / normalMm) * 100, 0)}% de um ano normal)` : ""}
          </span>
          {hit.payout > 0 ? (
            <>
              <span className="text-lg font-bold text-primary">Recebe {kz(hit.payout)}</span>
              <code className="font-mono text-[13px] text-text-2">
                {C} × {pct(hit.pct, 0)} = {kz(hit.payout)}
              </code>
            </>
          ) : (
            <span className="text-lg font-bold">Não há pagamento</span>
          )}
          <span className="text-caption text-text-2">
            {dry
              ? `Paga quando chove menos de ${formatNumber(T, T % 1 ? 1 : 0)} mm. Quanto menos chover, maior a parte do capital.`
              : `Paga quando chove mais de ${formatNumber(T, T % 1 ? 1 : 0)} mm. Quanto mais chover, maior a parte do capital.`}
          </span>
        </div>
        <PayoutTable rows={scaled} highlight={hit.row} caption="Cada nível paga uma parte do capital" direction={direction} />
        <p className="text-caption text-text-2">
          A conta final usa a chuva medida no fim da época, pelas regras do contrato. Estes números são para ajudar a escolher.
        </p>
      </div>
    </section>
  );
}
