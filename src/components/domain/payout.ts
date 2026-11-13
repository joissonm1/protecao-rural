import type { Kz, Mm, ProductParams } from "@/types";

type Curve = ProductParams["curve"];

/** Número de escalões da curva "Escalões": cada quarto do intervalo E–T vale mais 25% (decisão 16). */
export const STEPS = 4;

/** Fracção do intervalo percorrida abaixo de T: 0 em T (ou acima), 1 em E (ou abaixo). Trabalha em décimas de mm. */
function fraction(rainMm: Mm, triggerMm: Mm, exitMm: Mm): number {
  const span = Math.round((triggerMm - exitMm) * 10);
  if (span <= 0) return 0;
  const done = Math.round((triggerMm - rainMm) * 10);
  return Math.min(Math.max(done / span, 0), 1);
}

/** Percentagem do capital que a curva paga para uma chuva (0–1). Tudo a partir de T e E. */
export function payoutPct(rainMm: Mm, triggerMm: Mm, exitMm: Mm, curve: Curve = "LINEAR"): number {
  const f = fraction(rainMm, triggerMm, exitMm);
  return curve === "ESCALOES" ? Math.ceil(f * STEPS) / STEPS : f;
}

/** Indemnização em Kz inteiros, arredondada ao kwanza por defeito (RN-57). */
export function payoutKz(capital: Kz, rainMm: Mm, triggerMm: Mm, exitMm: Mm, curve: Curve = "LINEAR"): Kz {
  const span = Math.round((triggerMm - exitMm) * 10);
  if (span <= 0) return 0;
  if (curve === "ESCALOES") return Math.floor((capital * Math.ceil(fraction(rainMm, triggerMm, exitMm) * STEPS)) / STEPS);
  const done = Math.min(Math.max(Math.round((triggerMm - rainMm) * 10), 0), span);
  return Math.floor((capital * done) / span);
}

export type CurvePoint = { mm: Mm; pct: number };

/** Vértices da curva de 0 mm até `maxMm`, para desenhar. Linear: 4 pontos. Escalões: degraus entre E e T. */
export function curvePoints(triggerMm: Mm, exitMm: Mm, curve: Curve, maxMm: Mm): CurvePoint[] {
  if (curve === "LINEAR") {
    return [
      { mm: 0, pct: 1 },
      { mm: exitMm, pct: 1 },
      { mm: triggerMm, pct: 0 },
      { mm: maxMm, pct: 0 },
    ];
  }
  const step = (triggerMm - exitMm) / STEPS;
  const pts: CurvePoint[] = [{ mm: 0, pct: 1 }];
  // Paga (STEPS − k)/STEPS entre os degraus k e k+1; o primeiro degrau começa em E + step.
  for (let k = 1; k < STEPS; k++) {
    const at = exitMm + k * step;
    pts.push({ mm: at, pct: (STEPS - k + 1) / STEPS }, { mm: at, pct: (STEPS - k) / STEPS });
  }
  pts.push({ mm: triggerMm, pct: 1 / STEPS }, { mm: triggerMm, pct: 0 }, { mm: maxMm, pct: 0 });
  return pts;
}

const nf = new Intl.NumberFormat("pt-PT", { maximumFractionDigits: 1 });
const n = (v: number) => nf.format(v);

/** Fórmula escrita a partir de T e E (G3). Nunca com 310 e 125 fixos. */
export function payoutFormula(triggerMm: Mm, exitMm: Mm, curve: Curve = "LINEAR"): string {
  return curve === "ESCALOES"
    ? `Indemnização = Capital × escalão (25% por cada quarto entre ${n(exitMm)} e ${n(triggerMm)} mm) · 0% a partir de ${n(triggerMm)} mm · arredondada ao kwanza por defeito`
    : `Indemnização = Capital × (${n(triggerMm)} − chuva) / ${n(triggerMm - exitMm)} · limitada a 0–100% · arredondada ao kwanza por defeito`;
}
