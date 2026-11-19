import type { Mm, ProductParams, SeverityLevel } from "@/types";
import { payoutPct } from "./payout";

/** Nomes simples dos níveis de severidade (RN-14). Para quem não é técnico: evitar "limiar" e "sinistro". */
export const SEVERITY_LABEL: Record<SeverityLevel, string> = {
  NENHUMA: "Sem pagamento",
  LEVE: "Leve",
  MODERADA: "Moderada",
  SEVERA: "Severa",
  MAXIMA: "Máxima",
};

/**
 * Nível a partir da percentagem do capital que a curva paga (0–1).
 * Cortes ILUSTRATIVOS (a confirmar com a NOSSA): até 1/3 leve, até 2/3 moderada, abaixo de 100% severa, 100% máxima.
 * O nível só descreve; quem calcula o pagamento é a curva (RN-56).
 */
export function severityOfPct(pct: number): SeverityLevel {
  if (pct <= 0) return "NENHUMA";
  if (pct >= 1) return "MAXIMA";
  if (pct <= 1 / 3) return "LEVE";
  if (pct <= 2 / 3) return "MODERADA";
  return "SEVERA";
}

export function severityOf(
  rainMm: Mm,
  triggerMm: Mm,
  exitMm: Mm,
  curve: ProductParams["curve"] = "LINEAR",
  steps?: number,
): SeverityLevel {
  return severityOfPct(payoutPct(rainMm, triggerMm, exitMm, curve, steps));
}
