import type { Kz, Mm, ProductParams } from "@/types";

type Curve = ProductParams["curve"];

/** Número de escalões por defeito (decisão 16). Cada versão do produto traz o seu (`curveSteps`). */
export const DEFAULT_STEPS = 4;
export const MIN_STEPS = 2;
export const MAX_STEPS = 10;

/**
 * Fracção do intervalo percorrida para lá de T: 0 em T, 1 em E. Funciona nas duas direcções (SPEC §3.2):
 * seca (E < T) usa (T − R) / (T − E); excesso (E > T) usa (R − T) / (E − T), que é a mesma conta com o sinal trocado.
 * Trabalha em décimas de mm.
 */
function tenths(rainMm: Mm, triggerMm: Mm, exitMm: Mm): { done: number; span: number } {
  const signed = Math.round((triggerMm - exitMm) * 10);
  const dir = Math.sign(signed);
  const span = Math.abs(signed);
  const done = Math.min(Math.max(dir * Math.round((triggerMm - rainMm) * 10), 0), span);
  return { done, span };
}

function fraction(rainMm: Mm, triggerMm: Mm, exitMm: Mm): number {
  const { done, span } = tenths(rainMm, triggerMm, exitMm);
  return span === 0 ? 0 : done / span;
}

/** Percentagem do capital que a curva paga para uma chuva (0–1). Tudo a partir de T, E e escalões do produto. */
export function payoutPct(rainMm: Mm, triggerMm: Mm, exitMm: Mm, curve: Curve = "LINEAR", steps: number = DEFAULT_STEPS): number {
  const f = fraction(rainMm, triggerMm, exitMm);
  return curve === "ESCALOES" ? Math.ceil(f * steps) / steps : f;
}

/** Indemnização em Kz inteiros, arredondada ao kwanza por defeito (RN-57). Seca (E < T) ou excesso (E > T). */
export function payoutKz(capital: Kz, rainMm: Mm, triggerMm: Mm, exitMm: Mm, curve: Curve = "LINEAR", steps: number = DEFAULT_STEPS): Kz {
  const { done, span } = tenths(rainMm, triggerMm, exitMm);
  if (span === 0) return 0;
  if (curve === "ESCALOES") return Math.floor((capital * Math.ceil((done / span) * steps)) / steps);
  return Math.floor((capital * done) / span);
}

export type CurvePoint = { mm: Mm; pct: number };

/** Vértices da curva de 0 mm até `maxMm`, para desenhar. Linear: 4 pontos. Escalões: degraus entre E e T. Excesso (E > T): espelhada. */
export function curvePoints(triggerMm: Mm, exitMm: Mm, curve: Curve, maxMm: Mm, steps: number = DEFAULT_STEPS): CurvePoint[] {
  const excess = exitMm > triggerMm;
  if (curve === "LINEAR") {
    return excess
      ? [
          { mm: 0, pct: 0 },
          { mm: triggerMm, pct: 0 },
          { mm: exitMm, pct: 1 },
          { mm: maxMm, pct: 1 },
        ]
      : [
          { mm: 0, pct: 1 },
          { mm: exitMm, pct: 1 },
          { mm: triggerMm, pct: 0 },
          { mm: maxMm, pct: 0 },
        ];
  }
  if (excess) {
    const step = (exitMm - triggerMm) / steps;
    const pts: CurvePoint[] = [{ mm: 0, pct: 0 }, { mm: triggerMm, pct: 0 }, { mm: triggerMm, pct: 1 / steps }];
    for (let k = 1; k < steps; k++) {
      const at = triggerMm + k * step;
      pts.push({ mm: at, pct: k / steps }, { mm: at, pct: (k + 1) / steps });
    }
    pts.push({ mm: maxMm, pct: 1 });
    return pts;
  }
  const step = (triggerMm - exitMm) / steps;
  const pts: CurvePoint[] = [{ mm: 0, pct: 1 }];
  // Paga (steps − k)/steps entre os degraus k e k+1; o primeiro degrau começa em E + step.
  for (let k = 1; k < steps; k++) {
    const at = exitMm + k * step;
    pts.push({ mm: at, pct: (steps - k + 1) / steps }, { mm: at, pct: (steps - k) / steps });
  }
  pts.push({ mm: triggerMm, pct: 1 / steps }, { mm: triggerMm, pct: 0 }, { mm: maxMm, pct: 0 });
  return pts;
}

const nf = new Intl.NumberFormat("pt-PT", { maximumFractionDigits: 1 });
const n = (v: number) => nf.format(v);

/** Fórmula escrita a partir de T, E e escalões (G3). Nunca com 310 e 125 fixos. */
export function payoutFormula(triggerMm: Mm, exitMm: Mm, curve: Curve = "LINEAR", steps: number = DEFAULT_STEPS): string {
  const excess = exitMm > triggerMm;
  if (curve === "ESCALOES") {
    const [lo, hi] = excess ? [triggerMm, exitMm] : [exitMm, triggerMm];
    return `Indemnização = Capital × escalão (${steps} escalões de ${n(100 / steps)}% entre ${n(lo)} e ${n(hi)} mm) · 0% ${excess ? "até" : "a partir de"} ${n(triggerMm)} mm · arredondada ao kwanza por defeito`;
  }
  return excess
    ? `Indemnização = Capital × (chuva − ${n(triggerMm)}) / ${n(exitMm - triggerMm)} · limitada a 0–100% · arredondada ao kwanza por defeito`
    : `Indemnização = Capital × (${n(triggerMm)} − chuva) / ${n(triggerMm - exitMm)} · limitada a 0–100% · arredondada ao kwanza por defeito`;
}
