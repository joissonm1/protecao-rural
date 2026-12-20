import { CloudRain } from "lucide-react";
import { formatInt } from "@/lib/format";
import type { Dashboard } from "@/types";

/**
 * G2 · Faixa do topo (decisão 170): a frase simples da API e um medidor da chuva medida face ao limite de activação
 * e ao de saída da versão publicada. O medidor não decide nada: mostra os números que a API já devolve.
 */
export function HeadlineBand({ d }: { d: Dashboard }) {
  const measured =
    [...d.rainSeries].reverse().find((p) => p.measured !== null)?.measured ??
    null;
  // Com limites em % da normal (decisão 174), T e E dependem da estação de cada lavra: mostram-se os escalões.
  const tiers = !d.triggerMm && d.pctTiers?.length ? d.pctTiers : null;
  const T = tiers ? 0 : d.triggerMm;
  const E = tiers ? 0 : d.exitMm;
  const top = Math.max(T, E, measured ?? 0) * 1.15 || 1;
  const pct = (v: number) => `${Math.min(100, (v / top) * 100)}%`;
  const excess = E > T;
  const beyond = measured !== null && (excess ? measured > T : measured < T);

  return (
    <section className="grid gap-5 rounded-card bg-primary-deep p-6 text-white lg:grid-cols-[minmax(0,1.3fr)_minmax(280px,1fr)] lg:items-center">
      <div>
        <p className="text-caption font-semibold uppercase tracking-[.12em] text-accent">
          Em palavras simples
        </p>
        <p className="mt-2 font-display text-[19px] leading-snug font-semibold text-white">
          {d.headline ?? "Ainda não há chuva medida nesta campanha."}
        </p>
      </div>
      <div className="rounded-control bg-white/[.06] p-4 ring-1 ring-white/10">
        <div className="flex items-center justify-between gap-3 text-small">
          <span className="inline-flex items-center gap-2 text-text-on-dark">
            <CloudRain className="size-4 text-accent" aria-hidden /> Chuva
            medida
          </span>
          <span className="tabular font-display text-xl font-bold">
            {measured !== null
              ? `${formatInt(Math.round(measured))} mm`
              : "n/d"}
          </span>
        </div>
        <div
          className="relative mt-3 h-[12px] rounded-full bg-white/10"
          role="img"
          aria-label={
            tiers
              ? `Chuva medida ${measured ?? "n/d"} mm; limiar de activação ${tiers[0].limitPct}% da normal da estação de cada lavra.`
              : `Chuva medida ${measured ?? "n/d"} mm; limiar de activação ${T} mm; saída ${E} mm.`
          }
        >
          {measured !== null && !tiers ? (
            <span
              className={`gauge-fill absolute inset-y-0 left-0 rounded-full ${beyond ? "bg-accent" : "bg-white/70"}`}
              style={{ width: pct(measured) }}
            />
          ) : null}
          {tiers ? null : (
            <>
              <span
                className="absolute -inset-y-1 w-0.5 rounded bg-white"
                style={{ left: pct(T) }}
                aria-hidden
              />
              <span
                className="absolute -inset-y-1 w-0.5 rounded bg-white/50"
                style={{ left: pct(E) }}
                aria-hidden
              />
            </>
          )}
        </div>
        <div className="mt-2 flex justify-between text-caption text-text-on-dark tabular">
          {/* Na seca a saída fica à esquerda; no excesso, a activação. */}
          {tiers ? (
            <>
              <span>Activação {tiers[0].limitPct}% da normal</span>
              <span>Saída {tiers.at(-1)!.limitPct}% da normal</span>
            </>
          ) : (
            <>
              <span>
                {excess
                  ? `Activação ${formatInt(T)} mm`
                  : `Saída ${formatInt(E)} mm`}
              </span>
              <span>
                {excess
                  ? `Saída ${formatInt(E)} mm`
                  : `Activação ${formatInt(T)} mm`}
              </span>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
