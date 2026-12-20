import { describe, expect, it } from "vitest";
import { calculationFormula, calculationRows, tidyPlainText } from "@/lib/copy/explanation";
import { toExplanation } from "./client";

/** RN-89 · respostas reais do backend (repetição 2018/19): adiantamento e liquidação final. */
const FINAL = {"summary": "Houve seca na sua lavra de Massango: a chuva medida foi de 195.3 mm, abaixo da chuva de referência (310.0 mm). Como já recebeu 54400 Kz de adiantamento, o pagamento final restante é de 37360 Kz.", "calculation": {"mode": "FINAL_SETTLEMENT", "rules": ["RN-32", "RN-33", "RN-56", "RN-57", "RN-95", "RN-96"], "exitMm": "185.0", "formula": "R = 195.3 mm; T = 310.0 mm; E = 185.0 mm; C = 100000 Kz -> 91760 Kz", "capitalKz": "100000", "payoutPct": "91.76", "triggerMm": "310.0", "observedMm": "195.3", "sourceCode": "REPLAY_SOURCE", "datasetHash": "86a27c2235608924ad12b2a91b9917feb858dcdb27bd56973826b81eb080d51a", "indemnityKz": "91760", "netPayableKz": "37360", "alreadyPaidKz": "54400", "severityLabel": "SEVERA"}};
const ADVANCE = {"summary": "Adiantamento garantido para a sua lavra de Massango: a chuva medida até agora (177.0 mm) mais o máximo provável até ao fim da época (242.0 mm) fica abaixo da chuva mínima para receber (310.0 mm). Pagamento antecipado aprovado de 6400 Kz.", "calculation": {"mode": "ADVANCE", "rules": ["RN-95", "RN-57"], "exitMm": "185.0", "formula": "R_max_possivel = 177.0 + 65.0 = 242.0 mm; T = 310.0 mm; E = 185.0 mm", "capitalKz": "100000", "payoutPct": "54.4", "triggerMm": "310.0", "sourceCode": "REPLAY_SOURCE", "datasetHash": "e6bc0ce97a19bda983ad40e8d23c7315ca824d92d6182a9f34411308d986fe8b", "indemnityKz": "54400", "netPayableKz": "6400", "accumulatedMm": "177.0", "alreadyPaidKz": "48000", "maxPossibleMm": "242.0", "severityLabel": "SEVERA", "p95RemainingMm": "65.0"}};
const QUOTE = {
  summary: "Protecção para a sua lavra de Massango contra seca, com chuva mínima para receber abaixo de 310.0 mm e capital seguro de 100000 Kz. A sua parte do prémio é de 5160 Kz.",
  calculation: { mode: "QUOTE", rules: ["RN-10"], formula: "R = 0 mm; T = 310.0 mm; E = 185.0 mm; C = 100000 Kz -> 0 Kz", triggerMm: "310.0", exitMm: "185.0", capitalKz: "100000", indemnityKz: "0", sourceCode: "FONTE_COMBINADA_NACIONAL", datasetHash: "b1320499295e97e0" },
};
const NB = " ";

describe("duas camadas (RN-89)", () => {
  it("formata os números da frase do backend para o ecrã (regra 6)", () => {
    expect(tidyPlainText(QUOTE.summary)).toBe(
      `Protecção para a sua lavra de Massango contra seca, com chuva mínima para receber abaixo de 310 mm e capital seguro de 100${NB}000 Kz. A sua parte do prémio é de 5${NB}160 Kz.`,
    );
    expect(tidyPlainText(FINAL.summary)).toContain("195,3 mm");
    expect(tidyPlainText(FINAL.summary)).toContain(`37${NB}360 Kz`);
  });

  it("aceita o resumo novo do backend, já com espaços nos milhares e vírgula decimal (20/12)", () => {
    const novo = "Protecção para a sua lavra de Milho contra a seca: se na época chover menos de 552,8 mm, recebe dinheiro. Capital seguro de 100 000 Kz. A sua parte do prémio é de 2 858 Kz.";
    const t = tidyPlainText(novo);
    expect(t).toContain("552,8 mm");
    expect(t).toContain(`100${NB}000 Kz`);
    expect(t).toContain(`2${NB}858 Kz`);
  });

  it("na simulação não mostra chuva medida, valor nem fórmula", () => {
    const e = toExplanation(QUOTE)!;
    const labels = calculationRows(e).map((r) => r.label);
    expect(labels).toEqual(["Limite para receber", "Chuva com pagamento de 100%", "Capital seguro", "Fonte da chuva", "Selo dos dados"]);
    expect(calculationFormula(e)).toBeNull();
    expect(e.calculation.source).toBe("Fonte combinada nacional (INAMET + CHIRPS v3)");
  });

  it("na liquidação final mostra a conta, o adiantamento e o restante", () => {
    const e = toExplanation(FINAL)!;
    const rows = Object.fromEntries(calculationRows(e).map((r) => [r.label, r.value]));
    expect(rows).toMatchObject({
      "Chuva medida": "195,3 mm",
      Nível: "Severa",
      "Percentagem do capital": "91,76 %",
      "Valor calculado": `91${NB}760 Kz`,
      "Já recebido em adiantamento": `54${NB}400 Kz`,
      "A pagar agora": `37${NB}360 Kz`,
    });
    expect(calculationFormula(e)).toBe(`R = 195,3 mm; T = 310 mm; E = 185 mm; C = 100${NB}000 Kz -> 91${NB}760 Kz`);
  });

  it("no adiantamento mostra a chuva até agora e o máximo provável", () => {
    const e = toExplanation(ADVANCE)!;
    const labels = calculationRows(e).map((r) => r.label);
    expect(labels).toContain("Chuva até agora");
    expect(calculationFormula(e)).toBe("R_max_possivel = 177 + 65 = 242 mm; T = 310 mm; E = 185 mm");
  });

  it("nenhum texto do cliente usa palavras proibidas", () => {
    for (const raw of [QUOTE, FINAL, ADVANCE]) {
      const e = toExplanation(raw)!;
      const all = [tidyPlainText(e.summary), ...calculationRows(e).map((r) => r.label)].join(" ").toLowerCase();
      for (const w of ["limiar", "indicador", "sinistro", "evento"]) expect(all).not.toContain(w);
    }
  });

  it("sem frase devolve undefined (o ecrã mantém os textos por direcção)", () => {
    expect(toExplanation({ calculation: {} })).toBeUndefined();
    expect(toExplanation(null)).toBeUndefined();
  });
});
