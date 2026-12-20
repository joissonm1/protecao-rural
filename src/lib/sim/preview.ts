/**
 * C3 · Pré-visualização da simulação em tempo real (decisão 201), partilhada pela web e pela app.
 *
 * Única regra de negócio no front, permitida pelo SPEC §3.2: a pré-visualização do simulador, com a MESMA fórmula
 * da API (`shared/engine/pricing.ts` e a tabela de pagamentos que a API devolve). Serve para o número mudar no
 * instante em que o agricultor mexe no capital ou na chuva; a cotação da API chega logo a seguir e é ela que vale.
 *
 * Prémio, Anexo A.3 (R14 a R19), por camadas:
 *   prémio puro       PP = C × PE
 *   prémio de risco   PR = C × (PE + λ·σ)
 *   prémio comercial  PC = PR ÷ (1 − encargos)
 *   impostos          I  = PC × taxa de imposto
 *   prémio total      PT = PC + I (nunca abaixo do prémio mínimo)
 *   patrocinador      S  = PT × subsídio;  agricultor = PT − S
 * Kz sempre inteiros, arredondados por defeito (ROUND_DOWN), como na API.
 */
import type { PayoutRow, PremiumBreakdown } from "@/types";

/** Arredondamento por defeito em Kz, com folga para os erros de vírgula flutuante (ex.: 28 999,9999… → 29 000). */
export const kzDown = (v: number) => Math.max(0, Math.floor(v + 1e-6));

export interface PremiumPreview {
  capital: number;
  pure: number;
  risk: number;
  commercial: number;
  taxes: number;
  total: number;
  sponsor: number;
  farmer: number;
  /** Taxa comercial (% do capital) e percentagens usadas, para mostrar a fórmula. */
  ratePct: number;
  expectedLossPct: number;
  sigmaPct: number;
  lambda: number;
  expensesPct: number;
  taxesPct: number;
  subsidyPct: number;
  /** Quando o prémio mínimo da última cotação foi aplicado, o total pode ficar acima da conta. */
  minPremiumApplied: boolean;
}

/**
 * Prémio para um capital, a partir da última cotação da API (mesma estação, mesma série, mesmos parâmetros).
 * Todas as camadas são proporcionais ao capital (R14 a R17), por isso escalam-se os valores da cotação: é a forma
 * mais fiel, porque a decomposição da API traz as percentagens já arredondadas a 2 casas. As percentagens ficam
 * para explicar a fórmula. O prémio mínimo (R19), quando a cotação ficou nele, mantém-se.
 */
export function previewPremium(
  b: PremiumBreakdown,
  capital: number,
  subsidyPct: number,
  base: { capital: number; total: number },
): PremiumPreview {
  const k = base.capital > 0 ? capital / base.capital : 0;
  // Centro do intervalo do arredondamento por defeito da cotação (o valor exacto estava entre n e n + 1).
  const scale = (v: number | undefined) => (v === undefined ? 0 : (v + 0.5) * k);
  const pcExact = b.commercial !== undefined ? scale(b.commercial) : scale(b.total);
  const taxesPct = b.taxes !== undefined && b.commercial ? (b.taxes / b.commercial) * 100 : 0;
  const pc = kzDown(pcExact);
  const taxes = kzDown((pcExact * taxesPct) / 100);
  let total = b.commercial !== undefined ? pc + taxes : kzDown(scale(b.total));
  const minPremium = b.minPremiumApplied ? base.total : 0;
  const minPremiumApplied = total < minPremium;
  if (minPremiumApplied) total = minPremium;
  const sponsor = kzDown((total * subsidyPct) / 100);
  return {
    capital,
    pure: kzDown(scale(b.pure)),
    risk: kzDown(scale(b.risk)),
    commercial: pc,
    taxes,
    total,
    sponsor,
    farmer: total - sponsor,
    ratePct: capital > 0 ? (total / capital) * 100 : 0,
    expectedLossPct: b.expectedLossPct,
    sigmaPct: b.sigmaPct ?? 0,
    lambda: b.lambda ?? 0,
    expensesPct: b.expensesPct ?? 0,
    taxesPct,
    subsidyPct,
    minPremiumApplied,
  };
}

/** Percentagem do capital que cada linha da tabela paga, tirada da cotação da API (ex.: 25, 50, 100). */
export function tierPcts(table: PayoutRow[], baseCapital: number): number[] {
  return table.map((r) =>
    baseCapital > 0 ? Math.round((r.payout / baseCapital) * 10000) / 100 : 0,
  );
}

/** A tabela de pagamentos para outro capital: mesmas linhas, Kz = capital × % da linha, por defeito. */
export function previewTable(
  table: PayoutRow[],
  baseCapital: number,
  capital: number,
): PayoutRow[] {
  const pcts = tierPcts(table, baseCapital);
  return table.map((r, i) => ({ ...r, payout: kzDown((capital * pcts[i]) / 100) }));
}

export interface PayoutAt {
  /** Linha da tabela que se aplica (0 = sem pagamento). */
  row: number;
  pct: number;
  payout: number;
}

/**
 * Quanto recebe se chover `rainMm`, com a tabela da API (escalões). Seca: paga a linha mais forte cujo limite
 * fica acima da chuva medida («menos de X mm»). Chuva a mais: a linha mais forte cujo limite fica abaixo.
 */
export function payoutAt(
  table: PayoutRow[],
  baseCapital: number,
  capital: number,
  rainMm: number,
  dry: boolean,
): PayoutAt {
  const pcts = tierPcts(table, baseCapital);
  let best = 0;
  for (let i = 1; i < table.length; i += 1) {
    const hit = dry ? rainMm < table[i].rainMm : rainMm > table[i].rainMm;
    if (hit && pcts[i] >= pcts[best]) best = i;
  }
  return { row: best, pct: pcts[best], payout: kzDown((capital * pcts[best]) / 100) };
}
