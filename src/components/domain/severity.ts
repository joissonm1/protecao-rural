import type { Mm, ProductParams, SeverityLevel } from "@/types";
import { payoutPct } from "./payout";

/** Nomes simples dos níveis de severidade (RN-14). Para quem não é técnico: evitar "limiar" e "sinistro". */
export const SEVERITY_LABEL: Record<SeverityLevel, string> = {
  SEM_EVENTO: "Sem pagamento",
  LEVE: "Leve",
  MODERADA: "Moderada",
  SEVERA: "Severa",
  MAXIMA: "Máxima",
};

/**
 * Nível a partir da percentagem do capital que a curva paga (0–1).
 * Cortes iguais aos do motor do backend (`deriveLinearSeverity`, seed do produto A): até 25% leve,
 * até 50% moderada, abaixo de 100% severa, 100% máxima. Quando a API devolver `severity`, usar o dela.
 * O nível só descreve; quem calcula o pagamento é a curva (RN-56).
 */
export function severityOfPct(pct: number): SeverityLevel {
  if (pct <= 0) return "SEM_EVENTO";
  if (pct >= 1) return "MAXIMA";
  if (pct <= 0.25) return "LEVE";
  if (pct <= 0.5) return "MODERADA";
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
