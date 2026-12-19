import type { Mm } from "@/types";
import { cn } from "@/lib/utils";
import { rainScale } from "./payout";
import { paySide, type RiskDirection } from "@/lib/copy/direction";

/**
 * Medidor de chuva (C5, C6, início): barra com a chuva acumulada, marcadores E ("recebe tudo") e T ("limite")
 * e, opcionalmente, o normal até hoje. A escala vem de T e E (nunca números fixos).
 */
export function RainGauge({
  accumulatedMm,
  triggerMm,
  exitMm,
  normalMm,
  large = false,
  exitLabel = "paga tudo",
  direction = "SECA",
}: {
  accumulatedMm: Mm;
  triggerMm: Mm;
  exitMm: Mm;
  normalMm?: Mm;
  large?: boolean;
  exitLabel?: string;
  /** Só muda o texto: os marcadores já ficam na posição certa pela escala. */
  direction?: RiskDirection;
}) {
  const { max } = rainScale(triggerMm, exitMm);
  const pct = (v: Mm) => `${Math.min(100, Math.max(0, (v / max) * 100))}%`;
  const fmt = (v: Mm) => String(Math.round(v));
  return (
    <div className="flex flex-col gap-2">
      <div
        role="img"
        aria-label={`Chuva acumulada ${fmt(accumulatedMm)} mm. Limite ${fmt(triggerMm)} mm. ${paySide(direction) === "abaixo" ? "Abaixo" : "Acima"} de ${fmt(exitMm)} mm recebe o capital todo.`}
        className={cn("relative rounded-chip bg-primary-tint", large ? "h-[18px]" : "h-3.5")}
      >
        <span className="absolute inset-y-0 left-0 rounded-chip bg-chart-rain" style={{ width: pct(accumulatedMm) }} />
        {normalMm !== undefined ? (
          <span className="absolute -inset-y-1 w-0.5 bg-text-2" style={{ left: pct(normalMm) }} />
        ) : null}
        <span className="absolute -inset-y-1 w-0 border-l-[3px] border-dashed border-earth" style={{ left: pct(exitMm) }} />
        <span className="absolute -inset-y-1.5 w-[3px] rounded-full bg-error" style={{ left: pct(triggerMm) }} />
      </div>
      <div aria-hidden className={cn("flex justify-between gap-2 text-text-2 tabular", large ? "text-small" : "text-caption")}>
        <span>{large ? "0 mm" : "0"}</span>
        {normalMm !== undefined ? <span>Normal até hoje {fmt(normalMm)}</span> : null}
        <span>
          {fmt(exitMm)}
          {large ? " · " : " mm · "}
          {exitLabel}
        </span>
        <span>
          <span className="font-bold text-error">
            {fmt(triggerMm)}
            {large ? " · " : " mm · "}limite
          </span>
        </span>
        <span>{large ? `${max} mm` : max}</span>
      </div>
    </div>
  );
}
