import { describe, expect, it } from "vitest";
import { product } from "./data";
import { EXIT_MM, TRIGGER_MM, claimId, policyId } from "./constants";
import { backtestBySeason, buildQuadrants, buildStress, classifyQuadrant, farmProfileFor, indicatorsFor, landUseFor, quadrants, secondOpinionFlags, setDemoProduct, getDemoProduct, resetDemoProduct } from "./data-v3";

describe("classifyQuadrant", () => {
  it("cobre os quatro pares", () => {
    expect(classifyQuadrant(true, true)).toBe("PAGA_COM_PERDA");
    expect(classifyQuadrant(true, false)).toBe("PAGA_SEM_PERDA");
    expect(classifyQuadrant(false, true)).toBe("NAO_PAGA_COM_PERDA");
    expect(classifyQuadrant(false, false)).toBe("NAO_PAGA_SEM_PERDA");
  });
});

describe("backtestBySeason", () => {
  const seasons = backtestBySeason(product.backtest.seasonRainMm);
  it("tem 44 épocas, de 1981/82 a 2024/25, sem repetições", () => {
    expect(seasons).toHaveLength(44);
    expect(seasons[0].season).toBe("1981/82");
    expect(seasons[43].season).toBe("2024/25");
    expect(new Set(seasons.map((s) => s.season)).size).toBe(44);
  });
  it("195,3 mm cai em 2018/19 (decisão 47)", () => {
    expect(seasons.find((s) => s.season === "2018/19")?.rainMm).toBe(195.3);
  });
});

describe("quadrantes do backtest", () => {
  it("somam as 44 épocas e pagam 8", () => {
    const c = quadrants.counts;
    expect(c.PAGA_COM_PERDA + c.PAGA_SEM_PERDA + c.NAO_PAGA_COM_PERDA + c.NAO_PAGA_SEM_PERDA).toBe(44);
    expect(c.PAGA_COM_PERDA + c.PAGA_SEM_PERDA).toBe(8);
  });
  it("mostra pelo menos um falso positivo e um falso negativo (para a demonstração)", () => {
    expect(quadrants.counts.PAGA_SEM_PERDA).toBeGreaterThan(0);
    expect(quadrants.counts.NAO_PAGA_COM_PERDA).toBeGreaterThan(0);
  });
  it("com um T sem pagamentos nenhuma época paga", () => {
    const r = buildQuadrants(product.backtest.seasonRainMm, 0, "X", "Y");
    expect(r.counts.PAGA_COM_PERDA + r.counts.PAGA_SEM_PERDA).toBe(0);
  });
});

describe("carteira em stress", () => {
  const s = buildStress({
    productId: "X",
    exposedCapital: 118_400_000,
    premiums: { total: 15_300_000, farmers: 6_100_000, sponsor: 9_200_000 },
    rain: product.backtest.seasonRainMm,
    triggerMm: TRIGGER_MM,
    exitMm: EXIT_MM,
  });
  const worst = s.scenarios[0];
  it("o pior ano é 2018/19 (195,3 mm) e paga 91,76% do capital", () => {
    expect(worst.season).toBe("2018/19");
    expect(worst.rainMm).toBe(195.3);
    expect(worst.payout).toBe(Math.floor((118_400_000 * 114.7 * 10) / 1250)); // (310 − 195,3) / 125, em décimas
  });
  it("sem subsídio a sinistralidade é maior do que com subsídio", () => {
    expect(worst.lossRatioWithoutSubsidyPct).toBeGreaterThan(worst.lossRatioWithSubsidyPct);
  });
  it("o resseguro é o que passa da retenção e nunca é negativo", () => {
    expect(worst.reinsuranceNeeded).toBe(worst.payout - Math.floor(15_300_000 * 1.5));
    expect(s.scenarios.every((x) => x.reinsuranceNeeded >= 0)).toBe(true);
  });
  it("valores em Kz inteiros (RN-57)", () => {
    expect(s.scenarios.every((x) => Number.isInteger(x.payout) && Number.isInteger(x.reinsuranceNeeded))).toBe(true);
  });
});

describe("produto da demonstração", () => {
  it("troca para o B e volta ao A ao repor", () => {
    expect(setDemoProduct("PRD-EXEMPLO-B")?.active.direction).toBe("EXCESSO");
    expect(getDemoProduct().active.id).toBe("PRD-EXEMPLO-B");
    resetDemoProduct();
    expect(getDemoProduct().active.pilot).toBe(true);
  });
  it("recusa um produto que não existe", () => expect(setDemoProduct("nada")).toBeUndefined());
});

describe("segunda opinião e perfil do campo", () => {
  it("o caso 215 tem sinalização com 3 indicadores em stress e a regra pede pelo menos 2 de 4", () => {
    const f = secondOpinionFlags[claimId(215)];
    expect(f.rule).toBe("RN-85");
    expect(f.k).toBe(2);
    expect(f.n).toBe(4);
    const stress = indicatorsFor(policyId(215)).filter((i) => i.stress).map((i) => i.key);
    expect(stress.length).toBeGreaterThanOrEqual(f.k);
    expect(f.contributing.every((k) => stress.includes(k))).toBe(true);
  });
  it("as apólices sem sinalização têm todos os indicadores normais", () => {
    expect(indicatorsFor(policyId(123)).some((i) => i.stress)).toBe(false);
  });
  it("as apólices do seed têm área agrícola e perfil do campo", () => {
    for (const n of [123, 140, 187, 215]) {
      expect(landUseFor(policyId(n))).toBeDefined();
      expect(farmProfileFor(policyId(n))?.vegetation).toHaveLength(6);
    }
  });
  it("uma apólice que não existe devolve undefined", () => expect(farmProfileFor("NS-PAR-2018-999999")).toBeUndefined());
});
