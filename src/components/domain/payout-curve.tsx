import type { Mm, ProductParams } from "@/types";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { DEFAULT_STEPS, curvePoints } from "./payout";

const W = 600;
const H = 150;
const X0 = 40;
const X1 = 580;
const Y_TOP = 20;
const Y_BASE = 116;

const nf = new Intl.NumberFormat("pt-PT", { maximumFractionDigits: 1 });

/**
 * Pré-visualização da curva de indemnização (G3): 100% até E, desce até 0% em T, 0% acima.
 * Os vértices, os rótulos e a descrição acessível saem de T e E; nada fixo.
 */
export function PayoutCurve({
  triggerMm,
  exitMm,
  curve = "LINEAR",
  steps = DEFAULT_STEPS,
  className,
}: {
  triggerMm: Mm;
  exitMm: Mm;
  curve?: ProductParams["curve"];
  /** Escalões da versão do produto (só com `curve="ESCALOES"`). */
  steps?: number;
  className?: string;
}) {
  const excess = exitMm > triggerMm;
  const maxMm = Math.ceil((Math.max(triggerMm, exitMm) * 1.25) / 50) * 50;
  const x = (mm: Mm) => X0 + ((X1 - X0) * mm) / maxMm;
  const y = (pct: number) => Y_BASE - (Y_BASE - Y_TOP) * pct;
  const points = curvePoints(triggerMm, exitMm, curve, maxMm, steps)
    .map((p) => `${x(p.mm)},${y(p.pct)}`)
    .join(" ");
  const label = `Curva: 0% ${excess ? "abaixo" : "acima"} de ${nf.format(triggerMm)} mm, ${
    curve === "ESCALOES" ? `sobe em ${steps} escalões (ilustrativa)` : "sobe linearmente"
  } até 100% em ${nf.format(exitMm)} mm`;

  return (
    <div className={cn("relative", className)}>
      {curve === "ESCALOES" ? (
        <Badge tone="warn" size="sm" className="absolute top-0 right-0">
          Ilustrativa
        </Badge>
      ) : null}
      <svg role="img" aria-label={label} viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full">
        <path d={`M${X0} ${Y_BASE}H${X1}`} className="stroke-text-3" fill="none" />
        <path d={`M${X0} ${Y_TOP}V${Y_BASE}`} className="stroke-text-3" fill="none" />
        <path
          d={`M${x(exitMm)} ${Y_TOP}V${Y_BASE}M${x(triggerMm)} ${Y_TOP}V${Y_BASE}`}
          className="stroke-border"
          strokeDasharray="3 3"
          fill="none"
        />
        <polyline points={points} fill="none" className="stroke-primary" strokeWidth={3} strokeLinejoin="round" />
        <g className="fill-text-2" fontSize={11}>
          <text x={x(exitMm)} y={H - 6} textAnchor="middle">
            {nf.format(exitMm)} mm
          </text>
          <text x={x(triggerMm)} y={H - 6} textAnchor="middle">
            {nf.format(triggerMm)} mm
          </text>
          <text x={4} y={Y_TOP + 4}>
            100%
          </text>
          <text x={14} y={Y_BASE + 4}>
            0%
          </text>
        </g>
      </svg>
    </div>
  );
}
