/**
 * Duas camadas (RN-89): a frase simples e o «Ver cálculo» vêm do backend (`summary` e `calculation`).
 * Aqui só se formata para o ecrã: nenhuma conta, nenhuma regra. TS puro, partilhado pela web e pela app
 * Expo (`@shared/lib/copy/explanation`). Sem «limiar», «indicador», «sinistro» nem «evento» nos rótulos.
 */
import type { PlainExplanation, SeverityLevel } from "../../types";
import { formatInt, formatKz } from "../format";

/** 310 → "310"; 195.3 → "195,3" (vírgula decimal, sem ",0"). */
function mmText(v: number): string {
  const r = Math.round(v * 10) / 10;
  return Number.isInteger(r) ? formatInt(r) : `${formatInt(Math.trunc(r))},${Math.round(Math.abs(r % 1) * 10)}`;
}

/**
 * O backend escreve os números em bruto («100000 Kz», «310.0 mm»). Para o ecrã (regra 6): espaço nos
 * milhares, vírgula decimal e sem ",0". Só mexe em números seguidos de «Kz» ou «mm».
 */
export function tidyPlainText(text: string): string {
  // Aceita «100000», «100 000» (espaço normal, fino ou rígido) e «552.8» ou «552,8»: o backend passou a mandar o texto
  // já formatado a 20/12, e os resumos antigos guardados nas cotações vêm em bruto.
  const num = (n: string) => Number(n.replace(/[\s\u00A0\u202F]/g, "").replace(",", "."));
  return text
    .replace(/(\d{1,3}(?:[ \u00A0\u202F]\d{3})+|\d+(?:[.,]\d+)?)\s*Kz\b/g, (_, n: string) => formatKz(Math.floor(num(n))))
    .replace(/(\d{1,3}(?:[ \u00A0\u202F]\d{3})+(?:[.,]\d+)?|\d+(?:[.,]\d+)?)\s*mm\b/g, (_, n: string) => `${mmText(num(n))} mm`);
}

const SEVERITY: Record<SeverityLevel, string> = {
  SEM_EVENTO: "Sem pagamento",
  LEVE: "Leve",
  MODERADA: "Moderada",
  SEVERA: "Severa",
  MAXIMA: "Máxima",
};

export interface CalculationRow {
  label: string;
  value: string;
}

/**
 * Linhas do «Ver cálculo», pela ordem em que se lê a conta. Na simulação (`QUOTE`) ainda não há chuva
 * medida nem valor a pagar, por isso essas linhas e a fórmula não aparecem.
 */
export function calculationRows(e: PlainExplanation): CalculationRow[] {
  const c = e.calculation;
  const quote = c.mode === "QUOTE";
  const rows: CalculationRow[] = [];
  const mm = (label: string, v: number | undefined) => {
    if (v !== undefined) rows.push({ label, value: `${mmText(v)} mm` });
  };
  const kz = (label: string, v: number | undefined) => {
    if (v !== undefined) rows.push({ label, value: formatKz(v) });
  };

  if (!quote) {
    mm("Chuva medida", c.observedMm);
    mm("Chuva até agora", c.accumulatedMm);
    mm("Máximo provável até ao fim da época", c.p95RemainingMm);
    mm("Total máximo possível", c.maxPossibleMm);
  }
  mm("Limite para receber", c.triggerMm);
  mm("Chuva com pagamento de 100%", c.exitMm);
  mm("Limite do excesso de chuva", c.excessTriggerMm);
  mm("Excesso com pagamento de 100%", c.excessExitMm);
  kz("Capital seguro", c.capital);
  if (!quote) {
    if (c.severity) rows.push({ label: "Nível", value: SEVERITY[c.severity] ?? c.severity });
    if (c.payoutPct !== undefined) rows.push({ label: "Percentagem do capital", value: `${String(c.payoutPct).replace(".", ",")} %` });
    kz("Valor calculado", c.indemnity);
    if (c.alreadyPaid) kz("Já recebido em adiantamento", c.alreadyPaid);
    kz("A pagar agora", c.netPayable);
  }
  if (c.source) rows.push({ label: "Fonte da chuva", value: c.source });
  if (c.datasetHash) rows.push({ label: "Selo dos dados", value: `${c.datasetHash.slice(0, 12)}…` });
  return rows;
}

/**
 * Fórmula do backend (ex.: «R = 195.3 mm; T = 310.0 mm; …»), só depois de haver chuva medida.
 * Todos os números ficam no formato do ecrã (com e sem unidade), para a linha ler de forma igual.
 */
export const calculationFormula = (e: PlainExplanation): string | null =>
  e.calculation.mode === "QUOTE" || !e.calculation.formula
    ? null
    : e.calculation.formula.replace(/\d+(?:\.\d+)?/g, (n) => (n.includes(".") ? mmText(Number(n)) : formatInt(Number(n))));
