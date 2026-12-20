"use client";
import type { ClientPolicy } from "@/types";
import { useRainIndex } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { dayMonthLong, dayMonthShort, mmValue } from "./format";
import { RainGauge } from "./rain-gauge";

/** Diferença para o normal: "26 mm abaixo do normal" (aviso) ou "acima do normal". */
export function NormalDiffBadge({ accumulatedMm, normalMm }: { accumulatedMm: number; normalMm: number }) {
  const d = Math.round(accumulatedMm - normalMm);
  if (d === 0) return <Badge tone="info">Igual ao normal</Badge>;
  return <Badge tone={d < 0 ? "warn" : "ok"}>{`${Math.abs(d)} mm ${d < 0 ? "abaixo" : "acima"} do normal`}</Badge>;
}

/** Texto, medidor e fonte da chuva da apólice (C5 e início). Nunca diz "vai receber" antes da avaliação. */
export function RainSummary({ policy, large = false }: { policy: ClientPolicy; large?: boolean }) {
  const idx = useRainIndex(policy.id);
  const r = idx.data;
  if (!r) return <div className="h-24 animate-pulse rounded-control bg-surface-muted" />;
  const before = r.phase === "ANTES_DA_EPOCA";
  const source = `${r.source} · confirmado com ${r.confirmationSource}`;
  return (
    <div className="flex flex-col gap-3">
      {large ? (
        <>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-[20px] font-bold">Chuva na sua zona</h2>
            <span className="text-small text-text-2">
              {source} · {formatDate(r.updatedAt)}
            </span>
          </div>
          {before ? (
            <p className="text-base">A {dayMonthLong(policy.windowStart)} começa a sua época: a partir daí a chuva da sua zona conta para o seguro. Avisamos por SMS.</p>
          ) : (
            <div className="flex flex-wrap items-baseline gap-2.5">
              <span className="font-display text-[52px] leading-none font-extrabold tabular">{mmValue(r.accumulatedMm)}</span>
              <span className="text-[20px] font-semibold">mm desde {dayMonthShort(policy.windowStart)}</span>
              <NormalDiffBadge accumulatedMm={r.accumulatedMm} normalMm={r.normalToDateMm} />
            </div>
          )}
        </>
      ) : before ? (
        <p className="text-base">A {dayMonthLong(policy.windowStart)} começa a sua época: a partir daí a chuva da sua zona conta para o seguro. Avisamos por SMS.</p>
      ) : (
        <p className="text-base">
          Até hoje choveu <strong className="tabular">{mmValue(r.accumulatedMm)} mm</strong>. O normal até hoje é{" "}
          <span className="tabular">{mmValue(r.normalToDateMm)} mm</span>.
        </p>
      )}
      <RainGauge
        accumulatedMm={r.accumulatedMm}
        triggerMm={r.triggerMm}
        exitMm={r.exitMm}
        normalMm={large && !before ? r.normalToDateMm : undefined}
        large={large}
        exitLabel={large ? "recebe tudo" : "paga tudo"}
        direction={policy.direction}
      />
      {!large ? (
        <p className="text-caption text-text-2">
          Actualizado a {formatDate(r.updatedAt)} · {source}
        </p>
      ) : null}
    </div>
  );
}
