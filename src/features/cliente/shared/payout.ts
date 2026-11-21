import type { ActiveProduct, Kz, Mm, PayoutRow } from "@/types";
import { payoutKz } from "@/components/domain/payout";

type Curve = Pick<ActiveProduct, "triggerMm" | "exitMm" | "curve" | "curveSteps">;

/** Tabela "Se chover X → recebe Y" a partir de T e E (igual à da simulação): T, 3 pontos a cada 1/4 arredondados a 10 mm, E. */
export function payoutRows(capital: Kz, p: Curve): PayoutRow[] {
  const T = p.triggerMm;
  const E = p.exitMm;
  const pay = (mm: Mm) => payoutKz(capital, mm, T, E, p.curve, p.curveSteps);
  const mids = [1, 2, 3].map((k) => Math.round((T - (k * (T - E)) / 4) / 10) * 10);
  return [
    { rainMm: T, label: `${T} mm ou mais`, payout: pay(T) },
    ...mids.map((mm) => ({ rainMm: mm, label: `${mm} mm`, payout: pay(mm) })),
    { rainMm: E, label: `${E} mm ou menos`, payout: pay(E) },
  ];
}

/** Escala do medidor e do "Experimente": de ~E/2 a ~1,45×T, arredondada a 10 mm. */
export const rainScale = (triggerMm: Mm, exitMm: Mm) => ({
  // Funciona nas duas direcções: seca (E < T) e excesso (E > T).
  min: Math.floor((Math.min(triggerMm, exitMm) * 0.55) / 10) * 10,
  max: Math.ceil((Math.max(triggerMm, exitMm) * 1.45) / 10) * 10,
});

/** Linha da tabela mais próxima de uma chuva (para destacar o cenário actual). */
export function rowFor(rows: PayoutRow[], rainMm: Mm): number {
  if (!rows.length) return -1;
  const sorted = [...rows].sort((a, b) => b.rainMm - a.rainMm);
  if (rainMm >= sorted[0]!.rainMm) return rows.indexOf(sorted[0]!);
  if (rainMm <= sorted[sorted.length - 1]!.rainMm) return rows.indexOf(sorted[sorted.length - 1]!);
  let best = 0;
  rows.forEach((r, i) => {
    if (Math.abs(r.rainMm - rainMm) < Math.abs(rows[best]!.rainMm - rainMm)) best = i;
  });
  return best;
}
