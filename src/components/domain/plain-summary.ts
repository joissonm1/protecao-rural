import type { Claim } from "@/types";
import { formatKz, formatMm, formatNumber } from "@/lib/format";
import { SEVERITY_LABEL, severityOf } from "./severity";

/**
 * Camada 1 da linguagem simples (decisão A8): uma frase para quem não é técnico, com a chuva, o limite e o valor.
 * A camada 2 ("ver cálculo") é o resto do ecrã. Se a API já traz `summary`, usa-se esse.
 */
export function plainSummary(c: Claim): string {
  if (c.summary) return c.summary;
  const principal = c.evidence.find((e) => e.role === "PRINCIPAL");
  const rain = principal?.rainMm;
  if (!principal || rain == null)
    return "Ainda não há dados suficientes para decidir. O caso está com o Operador.";
  const t = `${formatNumber(c.triggerMm, 0)} mm`;
  // Excesso quando a saída está acima do limiar (E > T); seca no caso contrário.
  const excess = c.exitMm > c.triggerMm;
  if (excess ? rain <= c.triggerMm : rain >= c.triggerMm)
    return `Choveu ${formatMm(rain)}, ${excess ? "menos" : "mais"} do que ${t}. Este ano não há pagamento.`;
  const value = c.amount ?? principal.payout;
  const level =
    SEVERITY_LABEL[
      severityOf(rain, c.triggerMm, c.exitMm, c.curve, c.curveSteps)
    ].toLowerCase();
  return `Choveu ${formatMm(rain)}; ${excess ? "acima" : "abaixo"} de ${t} começa a receber. Recebe ${formatKz(value)} (${excess ? "chuva a mais" : "seca"} ${level}).`;
}
