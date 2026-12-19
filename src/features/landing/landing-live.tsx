"use client";

import { useState } from "react";
import { Sprout, Wheat } from "lucide-react";
import { noPay, triggerShort } from "@/lib/copy/direction";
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

/**
 * Simulador no topo da landing (SPEC §5.1, decisão 148): escolher o capital e mexer na chuva. Valores do produto
 * vêm de `/products/active`; o cálculo é o mesmo da API (`payoutKz`) e o resultado é indicativo. Textos pela
 * direcção do risco (regra 2).
 */
export function LandingSimulator() {
  const product = useActiveProduct();
  const p = product.data;
  const [capital, setCapital] = useState<number | null>(null);
  const [rain, setRain] = useState<number | null>(null);

  if (product.isLoading || !p) {
    return <div className="h-[440px] animate-pulse rounded-[28px] bg-white/10" aria-busy="true" aria-label="A carregar o simulador" />;
  }

  const cap = capital ?? p.capitalOptions.at(-1) ?? 0;
  const max = Math.round(Math.max(p.triggerMm, p.exitMm) * 1.4);
  const r = rain ?? Math.round((p.triggerMm + p.exitMm) / 2);
  const pay = payoutKz(cap, r, p.triggerMm, p.exitMm, p.curve, p.curveSteps);
  // A taxa só é conhecida numa simulação (POST /quotes); sem ela a landing não adivinha o prémio.
  const prem = p.ratePct !== null ? premium(cap, p.ratePct, p.subsidyPct) : null;

  return (
    <div id="simulador" className="rounded-[28px] bg-bg p-6 text-text shadow-[0_40px_80px_-30px_rgba(0,0,0,.6)] sm:p-7">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-[22px] font-extrabold leading-tight text-primary">Quanto pode receber?</h2>
        {p.demo ? <span className="text-caption font-semibold text-text-2">Valores de demonstração</span> : null}
      </div>

      <fieldset className="mt-5">
        <legend className="text-small font-bold text-text-2">1. Quanto quer proteger</legend>
        <div className="mt-2 grid grid-cols-[repeat(auto-fit,minmax(110px,1fr))] gap-2">
          {p.capitalOptions.map((c) => (
            <label
              key={c}
              className={cn(
                "flex min-h-12 cursor-pointer items-center justify-center rounded-[14px] px-2 text-center font-display text-[15px] font-extrabold tabular-nums transition-colors duration-200 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[var(--focus)] sm:text-base",
                c === cap ? "bg-primary text-white" : "bg-surface text-primary hover:bg-primary-tint",
              )}
            >
              <input type="radio" name="capital" value={c} checked={c === cap} onChange={() => setCapital(c)} className="sr-only" />
              {formatKz(c)}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-5">
        <label htmlFor="landing-rain" className="flex items-center justify-between text-small font-bold text-text-2">
          <span>2. Se chover na época</span>
          <span className="font-display text-[20px] font-extrabold tabular-nums text-chart-rain">{formatInt(r)} mm</span>
        </label>
        {/* Régua com a linha vermelha do limite (decisão 149). A posição segue o centro do cursor (16 px). */}
        <div className="relative mt-3">
          <span
            aria-hidden
            className="pointer-events-none absolute -top-2 bottom-[-8px] w-[3px] -translate-x-1/2 rounded-full bg-error"
            style={{ left: `calc(8px + (100% - 16px) * ${Math.min(1, p.triggerMm / max)})` }}
          />
          <input
            id="landing-rain"
            type="range"
            min={0}
            max={max}
            step={5}
            value={r}
            onChange={(e) => setRain(Number(e.target.value))}
            aria-describedby="landing-rain-limit"
            className="relative w-full accent-[var(--color-chart-rain)]"
          />
        </div>
        <div className="relative mt-2 h-5 text-caption tabular-nums">
          <span
            id="landing-rain-limit"
            className="absolute -translate-x-1/2 whitespace-nowrap font-bold text-error"
            style={{ left: `calc(8px + (100% - 16px) * ${Math.min(1, p.triggerMm / max)})` }}
          >
            limite {p.triggerMm} mm
          </span>
        </div>
      </div>

      <div className={cn("mt-4 rounded-[20px] p-5 transition-colors duration-300", pay > 0 ? "bg-primary text-white" : "bg-surface text-text")} aria-live="polite">
        <div className={cn("text-small font-bold", pay > 0 ? "text-accent" : "text-text-2")}>{pay > 0 ? "Recebe" : "Não há pagamento"}</div>
        <div className="font-display text-[34px] font-extrabold leading-tight tabular-nums">{formatKz(pay)}</div>
        <div className={cn("text-small", pay > 0 ? "text-text-on-dark" : "text-text-2")}>
          {pay > 0 ? `${triggerShort(p.direction, p.triggerMm)}. Sem peritagem.` : noPay(p.direction, p.triggerMm)}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-small">
        {prem ? (
          <span>
            Você paga <strong className="font-display text-base font-extrabold tabular-nums">{formatKz(prem.farmer)}</strong>
            <span className="text-text-2"> · o patrocinador paga {formatKz(prem.sponsor)}</span>
          </span>
        ) : (
          <span>
            Você paga <strong>{formatInt(100 - p.subsidyPct)}%</strong> do prémio
            <span className="text-text-2"> · o patrocinador paga {formatInt(p.subsidyPct)}%</span>
          </span>
        )}
        <span className="text-caption text-text-2">Adesão até {formatDate(p.subscriptionClose)}</span>
      </div>
    </div>
  );
}

/** Protecções, geradas a partir de `/catalog/products` (D-004). Estado em texto com ícone, sem pastilhas (decisão 148). */
export function LandingProducts() {
  const catalog = useProductCatalog();
  const items = catalog.data ?? [];

  return (
    <div className="grid gap-5 md:grid-cols-3">
      {catalog.isLoading
        ? [0, 1].map((i) => <div key={i} className="h-64 animate-pulse rounded-[24px] bg-surface" />)
        : items.map((p) => (
            <article key={p.id} className={cn("flex flex-col rounded-[24px] p-7", p.pilot ? "bg-primary text-white" : "bg-surface text-text")}>
              <span className={cn("flex items-center gap-2 text-small font-bold", p.pilot ? "text-accent" : "text-text-2")}>
                <span aria-hidden className={cn("size-2 rounded-full", p.pilot ? "bg-accent" : "bg-text-2")} />
                {p.pilot ? "Piloto activo" : "Em preparação"}
              </span>
              <Wheat className={cn("mt-6 size-8", p.pilot ? "text-accent" : "text-primary")} aria-hidden />
              <h3 className={cn("mt-4 font-display text-[22px] font-extrabold leading-tight", p.pilot ? "text-white" : "text-primary")}>{p.name}</h3>
              <p className={cn("mt-2 text-small", p.pilot ? "text-text-on-dark" : "text-text-2")}>
                {p.region} · {p.crop} · {p.windowLabel}
              </p>
              <p className={cn("mt-4 text-body", p.pilot ? "text-white" : "text-text")}>{p.limitsLabel}</p>
              <p className={cn("mt-auto pt-4 text-caption", p.pilot ? "text-text-on-dark" : "text-text-2")}>{p.note}</p>
            </article>
          ))}
      <article className="flex flex-col rounded-[24px] border-2 border-dashed border-border p-7 text-text">
        <span className="flex items-center gap-2 text-small font-bold text-text-2">
          <span aria-hidden className="size-2 rounded-full border-2 border-text-2" />
          Configurável
        </span>
        <Sprout className="mt-6 size-8 text-primary" aria-hidden />
        <h3 className="mt-4 font-display text-[22px] font-extrabold leading-tight text-primary">Outras culturas e regiões</h3>
        <p className="mt-2 text-body text-text-2">Cultura, região e risco (seca ou excesso de chuva) são parâmetros do produto, não código novo.</p>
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
    <figure className="rounded-[24px] bg-surface p-6 sm:p-7">
      <figcaption className="text-body">
        <strong className="font-display text-[28px] font-extrabold tabular-nums text-primary">
          {h.paidYears} de {h.totalYears}
        </strong>{" "}
        épocas em que este seguro teria pago (teste histórico).
      </figcaption>
      <div className="mt-4 flex h-24 items-end gap-[3px]" role="img" aria-label={`Em ${h.paidYears} de ${h.totalYears} épocas o seguro teria pago.`}>
        {h.seasons.map((s) => (
          <span
            key={s.season}
            title={`${s.season}: ${formatInt(s.rainMm)} mm`}
            className={cn("flex-1 rounded-t-[3px]", s.wouldPay ? "bg-earth" : "bg-primary/20")}
            style={{ height: `${Math.max(8, (s.rainMm / top) * 100)}%` }}
          />
        ))}
      </div>
      <div className="mt-2 flex items-center gap-4 text-caption text-text-2">
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-[2px] bg-earth" /> teria pago</span>
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-[2px] bg-primary/20" /> sem pagamento</span>
        <span className="ml-auto">Dados ilustrativos</span>
      </div>
    </figure>
  );
}
