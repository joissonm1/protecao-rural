"use client";
import { calculationFormula, calculationRows, tidyPlainText } from "@/lib/copy/explanation";
import { cn } from "@/lib/utils";
import type { PlainExplanation } from "@/types";

/**
 * Duas camadas (RN-89, FE-C-14): a frase simples do backend em cima e, fechado, o «Ver cálculo» com os
 * valores, as regras, a fonte e o selo dos dados. Usado no C3, C5 e C7. `bare`: sem caixa (dentro de outro cartão).
 */
export function PlainExplanationBlock({
  explanation,
  title = "Em resumo",
  bare = false,
  className,
}: {
  explanation: PlainExplanation;
  title?: string | null;
  bare?: boolean;
  className?: string;
}) {
  const rows = calculationRows(explanation);
  const formula = calculationFormula(explanation);
  const { rules } = explanation.calculation;
  return (
    <section
      aria-label={title ?? "Explicação"}
      className={cn("flex flex-col gap-2.5", !bare && "rounded-card border border-border bg-surface p-[18px]", className)}
    >
      {title ? <div className="label-caps">{title}</div> : null}
      <p className="text-[15px] leading-normal">{tidyPlainText(explanation.summary)}</p>
      <details className="group rounded-control border border-border">
        <summary className="flex min-h-12 cursor-pointer items-center px-3.5 text-sm font-semibold text-info">Ver cálculo</summary>
        <div className="flex flex-col gap-3 border-t border-border px-3.5 py-3">
          {rows.length ? (
            <dl className="flex flex-col gap-1.5 text-sm">
              {rows.map((r) => (
                <div key={r.label} className="flex items-baseline justify-between gap-4">
                  <dt className="shrink-0 text-text-2">{r.label}</dt>
                  <dd className="tabular min-w-0 text-right font-semibold">{r.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          {formula ? <p className="break-words rounded-control bg-bg px-3 py-2 font-mono text-caption">{formula}</p> : null}
          {rules.length ? (
            <p className="text-caption text-text-2">
              Regras aplicadas: <span className="tabular">{rules.join(", ")}</span>
            </p>
          ) : null}
        </div>
      </details>
    </section>
  );
}
