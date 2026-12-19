"use client";

import { useState } from "react";
import { ArrowDown, CloudRain, Sprout, Wheat } from "lucide-react";
import { payoutKz } from "@/components/domain/payout";
import { useActiveProduct, useProductCatalog } from "@/lib/api";
import { formatDate, formatInt, formatKz } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Prémio, como no backend: Kz inteiros, por defeito (RN-57). */
function premium(capital: number, ratePct: number, subsidyPct: number) {
  const total = Math.floor((capital * Math.round(ratePct * 100)) / 10_000);
  const sponsor = Math.floor((total * Math.round(subsidyPct * 100)) / 10_000);
  return { total, sponsor, farmer: total - sponsor };
}

/** Secção 04 · Simulador (SPEC §5.1). Valores do produto vêm de `/products/active`; o resultado é indicativo. */
export function LandingSimulator() {
  const product = useActiveProduct();
  const p = product.data;
  const [capital, setCapital] = useState<number | null>(null);
  const [rain, setRain] = useState<number | null>(null);

  if (product.isLoading || !p) {
    return (
      <div className="h-[460px] animate-pulse rounded-[20px] bg-white/10" aria-busy="true" aria-label="A carregar o simulador" />
    );
  }

  const cap = capital ?? p.capitalOptions.at(-1) ?? 0;
  const max = Math.round(p.triggerMm * 1.4);
  const r = rain ?? Math.round((p.triggerMm + p.exitMm) / 2);
  const pay = payoutKz(cap, r, p.triggerMm, p.exitMm, p.curve, p.curveSteps);
  // A taxa só é conhecida numa simulação (POST /quotes); sem ela a landing não adivinha o prémio.
  const prem = p.ratePct !== null ? premium(cap, p.ratePct, p.subsidyPct) : null;

  return (
    <div className="rounded-[24px] bg-surface p-6 text-text shadow-[0_40px_80px_-30px_rgba(0,0,0,.55)] ring-1 ring-white/10 sm:p-8">
      <fieldset>
        <legend className="text-small font-semibold uppercase tracking-[.06em] text-text-2">Capital seguro</legend>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {p.capitalOptions.map((c) => (
            <label
              key={c}
              className={cn(
                "flex min-h-12 cursor-pointer items-center justify-center rounded-control border px-3 text-center font-display text-lg font-extrabold tabular-nums transition-colors duration-200 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-info",
                c === cap ? "border-primary bg-primary-tint text-primary" : "border-border hover:border-primary",
              )}
            >
              <input type="radio" name="capital" value={c} checked={c === cap} onChange={() => setCapital(c)} className="sr-only" />
              {formatKz(c)}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-6 rounded-card bg-bg p-4">
        {prem ? (
          <>
            <div className="text-small text-text-2">Você paga</div>
            <div className="font-display text-[32px] font-extrabold tabular-nums text-primary">{formatKz(prem.farmer)}</div>
            <div className="text-small tabular-nums text-text-2">
              Prémio {formatKz(prem.total)} · o patrocinador paga {formatKz(prem.sponsor)}
            </div>
          </>
        ) : (
          <>
            <div className="text-small text-text-2">Você paga</div>
            <div className="text-body font-semibold text-primary">
              {formatInt(100 - p.subsidyPct)}% do prémio. O patrocinador paga {formatInt(p.subsidyPct)}%.
            </div>
            <div className="text-small text-text-2">O valor exacto aparece quando simular com a sua lavra.</div>
          </>
        )}
      </div>

      <div className="mt-6">
        <label htmlFor="landing-rain" className="flex items-center justify-between text-small font-semibold">
          <span className="flex items-center gap-2">
            <CloudRain className="size-4 text-chart-rain" aria-hidden /> Se chover na época
          </span>
          <span className="tabular-nums">{formatInt(r)} mm</span>
        </label>
        <input
          id="landing-rain"
          type="range"
          min={0}
          max={max}
          step={5}
          value={r}
          onChange={(e) => setRain(Number(e.target.value))}
          className="mt-3 w-full accent-[var(--color-primary)]"
        />
        <div className="mt-1 flex justify-between text-caption tabular-nums text-text-2">
          <span>{p.exitMm} mm ou menos: recebe tudo</span>
          <span>limite {p.triggerMm} mm</span>
        </div>
      </div>

      <div
        className={cn("mt-6 rounded-card p-4 transition-colors duration-500", pay > 0 ? "bg-success-bg text-success-fg" : "bg-neutral-bg text-text")}
        aria-live="polite"
      >
        <div className="text-small font-semibold">{pay > 0 ? "Recebe" : "Não há pagamento"}</div>
        <div className="font-display text-[28px] font-extrabold tabular-nums">{formatKz(pay)}</div>
        <div className="text-small">
          {pay > 0
            ? `Choveu menos de ${p.triggerMm} mm: o seguro paga sozinho, sem peritagem.`
            : `Se chover ${p.triggerMm} mm ou mais, não há pagamento.`}
        </div>
      </div>

      <p className="mt-4 text-caption text-text-2">
        Valores de demonstração. Subscrição até {formatDate(p.subscriptionClose)}. Chuva que decide: {p.primarySource}; confirmação:{" "}
        {p.confirmationSource}.
      </p>
      <a
        href="#app"
        className="group mt-5 flex min-h-12 items-center justify-center gap-2 rounded-control bg-primary px-5 font-semibold text-white transition-colors duration-200 hover:bg-primary-hover hover:text-white"
      >
        Gostou? Descarregue a app
        <ArrowDown className="size-4 transition-transform duration-300 group-hover:translate-y-0.5" aria-hidden />
      </a>
    </div>
  );
}

/** Secção 03 · Protecções, geradas a partir de `/catalog/products` (D-004). */
export function LandingProducts() {
  const catalog = useProductCatalog();
  const items = catalog.data ?? [];

  return (
    <div className="grid gap-5 md:grid-cols-3">
      {catalog.isLoading
        ? [0, 1].map((i) => <div key={i} className="h-64 animate-pulse rounded-[20px] bg-surface" />)
        : items.map((p) => (
            <article
              key={p.id}
              className={cn(
                "flex flex-col rounded-[20px] p-7",
                p.pilot ? "bg-primary-deep text-white ring-1 ring-primary" : "border border-border bg-surface text-text",
              )}
            >
              <span
                className={cn(
                  "inline-flex w-fit items-center gap-1.5 rounded-control px-3 py-1 text-caption font-semibold uppercase tracking-[.06em]",
                  p.pilot ? "bg-accent/15 text-accent" : "bg-primary-tint text-primary",
                )}
              >
                {p.pilot ? "Piloto activo" : "Em preparação"}
              </span>
              <span className={cn("mt-6 flex size-12 items-center justify-center rounded-tile", p.pilot ? "bg-white/10" : "bg-primary-tint")}>
                <Wheat className={cn("size-6", p.pilot ? "text-accent" : "text-primary")} aria-hidden />
              </span>
              <h3 className={cn("mt-4 font-display text-xl font-extrabold", p.pilot ? "text-white" : "text-primary")}>{p.name}</h3>
              <p className={cn("mt-1 text-small", p.pilot ? "text-text-on-dark" : "text-text-2")}>
                {p.region} · {p.crop} · {p.windowLabel}
              </p>
              <p className={cn("mt-4 text-body", p.pilot ? "text-white" : "text-text")}>{p.limitsLabel}</p>
              <p className={cn("mt-auto pt-4 text-caption", p.pilot ? "text-text-on-dark" : "text-text-2")}>{p.note}</p>
            </article>
          ))}
      <article className="flex flex-col rounded-[20px] border border-dashed border-border bg-bg p-7 text-text">
        <span className="inline-flex w-fit rounded-control bg-surface px-3 py-1 text-caption font-semibold uppercase tracking-[.06em] text-primary ring-1 ring-border">
          Configurável
        </span>
        <span className="mt-6 flex size-12 items-center justify-center rounded-tile bg-surface ring-1 ring-border">
          <Sprout className="size-6 text-primary" aria-hidden />
        </span>
        <h3 className="mt-3 font-display text-xl font-extrabold text-primary">Outras culturas e regiões</h3>
        <p className="mt-2 text-body text-text-2">
          Cultura, região e direcção do risco (seca ou excesso de chuva) são parâmetros do produto, não código novo.
        </p>
      </article>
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
      <div className="mt-4 flex h-24 items-end gap-[3px]" role="img" aria-label={`Em ${h.paidYears} de ${h.totalYears} épocas o seguro teria pago.`}>
        {h.seasons.map((s) => (
          <span
            key={s.season}
            title={`${s.season}: ${formatInt(s.rainMm)} mm`}
            className={cn("flex-1 rounded-t-[2px]", s.wouldPay ? "bg-warning" : "bg-primary-tint")}
            style={{ height: `${Math.max(8, (s.rainMm / top) * 100)}%` }}
          />
        ))}
      </div>
      <div className="mt-2 flex items-center gap-4 text-caption text-text-2">
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-[2px] bg-warning" /> teria pago</span>
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-[2px] bg-primary-tint" /> sem pagamento</span>
        <span className="ml-auto">Dados ilustrativos</span>
      </div>
    </figure>
  );
}
