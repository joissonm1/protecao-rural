import { describe, expect, it } from "vitest";
import { formatInt } from "../../format";
import { tidySummary } from "./outlook";

describe("Previsão (decisão 175)", () => {
  it("formata a frase simples da API: Kz com milhares, vírgula decimal e datas dd/mm/aaaa", () => {
    expect(tidySummary("Até agora caíram 401.2 mm. Se assim for, deve receber cerca de 25000 Kz no fim da época.")).toBe(
      `Até agora caíram 401,2 mm. Se assim for, deve receber cerca de ${formatInt(25000)} Kz no fim da época.`,
    );
    expect(tidySummary("A protecção do seu milho começa a 2026-11-01.")).toBe("A protecção do seu milho começa a 01/11/2026.");
  });
});
