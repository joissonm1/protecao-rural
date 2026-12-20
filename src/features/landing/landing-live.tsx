"use client";

import { Clock, Wheat } from "lucide-react";
import { COVERAGE_REGIONS } from "@/lib/geo/coverage";
import { useActiveProduct, useProductCatalog } from "@/lib/api";
import { formatInt } from "@/lib/format";
import { cn } from "@/lib/utils";
import { cropName } from "@/lib/copy/direction";

/** Os nomes da API trazem travessões («Seca — Massango»); no site usa-se o ponto médio (D-030). */
const noDash = (t: string) => t.replace(/\s*[—–]\s*/g, " · ");

/** Protecções, geradas a partir de `/catalog/products` (D-004). */
export function LandingProducts() {
  const catalog = useProductCatalog();
  // Só as protecções da zona coberta; a província em preparação aparece num cartão à parte (decisão 174).
  const items = (catalog.data ?? []).filter((p) => p.available !== false);

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {catalog.isLoading
        ? [0, 1].map((i) => (
            <div
              key={i}
              className="h-64 animate-pulse rounded-[20px] bg-surface"
            />
          ))
        : items.map((p) => (
            <article
              key={p.id}
              className={cn(
                "landing-lift flex flex-col rounded-[20px] p-7",
                p.pilot
                  ? "bg-primary-deep text-white ring-1 ring-primary"
                  : "border border-border bg-surface text-text",
              )}
            >
              <Wheat
                className={cn(
                  "size-7",
                  p.pilot ? "text-accent" : "text-primary",
                )}
                aria-hidden
              />
              <h3
                className={cn(
                  "mt-4 font-display text-xl font-extrabold",
                  p.pilot ? "text-white" : "text-primary",
                )}
              >
                {noDash(p.name)}
              </h3>
              <p
                className={cn(
                  "mt-1 text-small",
                  p.pilot ? "text-text-on-dark" : "text-text-2",
                )}
              >
                {noDash(p.region)} · {cropName(p.crop)} · chuva de{" "}
                {p.windowLabel}
              </p>
              <p
                className={cn(
                  "mt-4 text-body",
                  p.pilot ? "text-white" : "text-text",
                )}
              >
                {p.limitsLabel}
              </p>
              <p
                className={cn(
                  "mt-auto pt-4 text-caption",
                  p.pilot ? "text-text-on-dark" : "text-text-2",
                )}
              >
                {p.note}
              </p>
            </article>
          ))}
      {!catalog.isLoading
        ? COVERAGE_REGIONS.filter((r) => r.status === "EM_BREVE").map((r) => (
            <article
              key={r.provincia}
              className="flex flex-col rounded-[20px] border border-dashed border-text-3 bg-surface p-7 text-text"
            >
              <Clock className="size-7 text-text-2" aria-hidden />
              <h3 className="mt-4 font-display text-xl font-extrabold text-primary">
                {r.provincia} · em breve
              </h3>
              <p className="mt-1 text-small text-text-2">
                {(r.plannedCrops ?? []).join(", ")}
              </p>
              <p className="mt-4 text-body">
                Protecção contra o excesso de chuva e as cheias, em preparação
                com o INAMET.
              </p>
              <p className="mt-auto pt-4 text-caption text-text-2">
                Ainda não está disponível para adesão.
              </p>
            </article>
          ))
        : null}
    </div>
  );
}

/** Faixa de "8 de 44 épocas" (HistoryStrip simples) com os dados do produto. */
export function LandingHistory() {
  const product = useActiveProduct();
  const h = product.data?.history;
  if (!h) return <div className="h-28 animate-pulse rounded-card bg-surface" />;
  // Sem o histórico por época na API (só vem numa simulação), a faixa não aparece.
  if (!h.totalYears || !h.seasons.length) return null;
  const top = Math.max(...h.seasons.map((s) => s.rainMm));
  return (
    <figure className="rounded-card border border-border bg-surface p-6">
      <figcaption className="text-body">
        <strong className="font-display text-2xl font-extrabold tabular-nums text-primary">
          {h.paidYears} de {h.totalYears}
        </strong>{" "}
        épocas em que este seguro teria pago (teste histórico).
      </figcaption>
      <div
        className="reveal-bars mt-4 flex h-24 items-end gap-[3px]"
        role="img"
        aria-label={`Em ${h.paidYears} de ${h.totalYears} épocas o seguro teria pago.`}
      >
        {h.seasons.map((s, i) => (
          <span
            key={s.season}
            title={`${s.season}: ${formatInt(s.rainMm)} mm`}
            className={cn(
              "flex-1 rounded-t-[2px]",
              s.wouldPay ? "bg-primary" : "bg-border",
            )}
            style={
              {
                height: `${Math.max(8, (s.rainMm / top) * 100)}%`,
                "--i": i,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
      <div className="mt-2 flex items-center gap-4 text-caption text-text-2">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-[2px] bg-primary" /> teria pago
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-[2px] bg-border" /> sem pagamento
        </span>
        <span className="ml-auto">Dados ilustrativos</span>
      </div>
    </figure>
  );
}
