/**
 * Tabela em degraus do Anexo A.5 (decisão 174): «menos de 75% da chuva normal → 25% do capital» e por aí fora.
 * O front não calcula o valor: lê-o da tabela que a API devolveu na simulação (`severityTable`). Isto só escolhe a
 * linha da tabela para uma chuva, com a mesma regra do motor do backend (`shared/engine/curve.ts`): os limites são
 * estritos, por isso chover exactamente o limite ainda não paga.
 * TS puro: web e app Expo (`@shared/lib/payout-steps`).
 */
import type { PayoutRow } from "../types";

/** A tabela é em degraus quando o primeiro degrau já paga no próprio limite (a linha 0 é «não paga»). */
export function isStepTable(rows: PayoutRow[]): boolean {
  return rows.length > 1 && rows[0].payout === 0 && Math.abs(rows[1].rainMm - rows[0].rainMm) < 0.1 && rows[1].payout > 0;
}

/**
 * Linha da tabela que se aplica a uma chuva. Seca: o degrau mais fundo com chuva abaixo do limite dele.
 * Excesso: o degrau mais alto com chuva acima do limite dele. Sem degrau, a linha 0 (não paga).
 */
export function stepRowIndex(rows: PayoutRow[], rainMm: number, excess: boolean): number {
  let best = 0;
  rows.forEach((r, i) => {
    if (i === 0) return;
    const hit = excess ? rainMm > r.rainMm : rainMm < r.rainMm;
    if (!hit) return;
    const deeper = excess ? r.rainMm >= rows[best].rainMm || best === 0 : r.rainMm <= rows[best].rainMm || best === 0;
    if (deeper) best = i;
  });
  return best;
}

/** «75% da chuva normal» (para a tabela e o certificado). */
export const pctOfNormalText = (pct: number) => `${String(Math.round(pct * 10) / 10).replace(".", ",")}% da chuva normal`;

/**
 * Tabela em degraus a partir dos limites da apólice: T e E em mm (os da estação da lavra, que a API devolveu) e os
 * escalões em % da normal. Mesma conta do motor (`resolveWindowForNormal`): normal = T ÷ 1.º limite; cada limite em
 * mm = normal × limite %; valor = capital × pagamento %, arredondado ao kwanza por defeito (RN-57).
 */
export function stepRowsFromTiers(
  capital: number,
  triggerMm: number,
  tiers: { limitPct: number; payoutPct: number; severity: PayoutRow["severity"] }[],
  excess: boolean,
): PayoutRow[] {
  if (!tiers.length || !(triggerMm > 0)) return [];
  const normal = (triggerMm * 100) / tiers[0].limitPct;
  const mmOf = (pct: number) => Math.round(((normal * pct) / 100) * 10) / 10;
  const txt = (mm: number) => (Number.isInteger(mm) ? String(mm) : mm.toFixed(1).replace(".", ","));
  const T = mmOf(tiers[0].limitPct);
  return [
    { rainMm: T, label: `${txt(T)} mm ou ${excess ? "menos" : "mais"}`, payout: 0, severity: "SEM_EVENTO", pctOfNormal: tiers[0].limitPct },
    ...tiers.map((t) => {
      const mm = mmOf(t.limitPct);
      return {
        rainMm: mm,
        label: `${excess ? "mais de" : "menos de"} ${txt(mm)} mm`,
        payout: Math.floor((capital * t.payoutPct) / 100),
        severity: t.severity,
        pctOfNormal: t.limitPct,
      };
    }),
  ];
}
