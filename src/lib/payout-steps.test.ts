import { describe, expect, it } from "vitest";
import { payoutTable } from "./api/gateway/client";
import { isStepTable, stepRowIndex, stepRowsFromTiers } from "./payout-steps";
import { COVERAGE_REGIONS, municipioAt, regionAt } from "./geo/coverage";

const TIERS = [
  { limitPct: 75, payoutPct: 25, severity: "LEVE" as const },
  { limitPct: 60, payoutPct: 50, severity: "MODERADA" as const },
  { limitPct: 45, payoutPct: 100, severity: "SEVERA" as const },
];

describe("degraus do Anexo A.5 (decisão 174)", () => {
  // Cela EEAC, milho: normal 737 mm → 552,75 / 442,2 / 331,65 mm (resposta real de POST /quotes).
  const quote = {
    severityTable: [
      { severity: "LEVE", payoutPct: "25", rainfallMm: "552.75", indemnityKz: "25000" },
      { severity: "MODERADA", payoutPct: "50", rainfallMm: "442.2", indemnityKz: "50000" },
      { severity: "SEVERA", payoutPct: "100", rainfallMm: "331.65", indemnityKz: "100000" },
    ],
  };
  const rows = payoutTable(quote, 552.8, 331.7, TIERS, 737);

  it("a tabela da simulação começa em «não paga» e escreve «menos de» com a % da normal", () => {
    expect(isStepTable(rows)).toBe(true);
    expect(rows.map((r) => [r.label, r.payout, r.pctOfNormal])).toEqual([
      ["552,8 mm ou mais", 0, 75],
      ["menos de 552,8 mm", 25000, 75],
      ["menos de 442,2 mm", 50000, 60],
      ["menos de 331,7 mm", 100000, 45],
    ]);
  });

  it("escolhe o degrau como o motor: limites estritos, o mais fundo que se aplica", () => {
    expect(stepRowIndex(rows, 600, false)).toBe(0);
    expect(stepRowIndex(rows, 552.8, false)).toBe(0);
    expect(stepRowIndex(rows, 500, false)).toBe(1);
    expect(stepRowIndex(rows, 400, false)).toBe(2);
    expect(stepRowIndex(rows, 100, false)).toBe(3);
  });

  it("refaz a tabela a partir dos limites da apólice, com o kwanza por defeito", () => {
    const fromPolicy = stepRowsFromTiers(75_000, 552.75, TIERS, false);
    expect(fromPolicy.map((r) => [r.rainMm, r.payout])).toEqual([
      [552.8, 0],
      [552.8, 18750],
      [442.2, 37500],
      [331.7, 75000],
    ]);
  });

  it("excesso: «mais de», degrau mais alto acima do limite", () => {
    const ex = stepRowsFromTiers(100_000, 1400, [
      { limitPct: 140, payoutPct: 25, severity: "LEVE" },
      { limitPct: 160, payoutPct: 50, severity: "MODERADA" },
      { limitPct: 180, payoutPct: 100, severity: "SEVERA" },
    ], true);
    expect(ex[1].label).toBe("mais de 1400 mm");
    expect(stepRowIndex(ex, 1700, true)).toBe(2);
    expect(stepRowIndex(ex, 1400, true)).toBe(0);
  });
});

describe("cobertura (decisão 174)", () => {
  it("Cuanza Sul: 20 km à volta das estações; o Calulo fica de fora", () => {
    expect(municipioAt(-11.29, 15.0)).toBe("Cela");
    expect(municipioAt(-10.86, 14.36)).toBe("Amboim");
    expect(municipioAt(-10.52, 16.01)).toBe("Mussende");
    expect(municipioAt(-9.98, 14.9)).toBeNull(); // Calulo
  });

  it("Icolo e Bengo: 20 km à volta de Quiminha e do Zango; longe das estações não há seguro", () => {
    expect(municipioAt(-9.11, 13.7)).toBe("Catete");
    expect(municipioAt(-9.6, 14.3)).toBeNull();
    expect(COVERAGE_REGIONS.some((r) => /cunene|huíla/i.test(r.provincia))).toBe(false);
  });
});

describe("Icolo e Bengo (decisão 176)", () => {
  it("abre as zonas de Quiminha (Catete) e do Zango e escreve o artigo certo de cada cultura", async () => {
    const { regionAt } = await import("./geo/coverage");
    const { yourCrop } = await import("./copy/direction");
    expect(regionAt(-9.05, 13.75)?.referencePoint).toBe("Quiminha");
    expect(regionAt(-9.07, 13.43)?.municipio).toBe("Zango");
    expect(regionAt(-9.07, 13.43)?.status).toBe("ACTIVA");
    expect([yourCrop("Mandioca"), yourCrop("Citrinos"), yourCrop("Milho"), yourCrop("Batata-doce")]).toEqual([
      "a sua mandioca",
      "os seus citrinos",
      "o seu milho",
      "a sua batata-doce",
    ]);
  });
});
