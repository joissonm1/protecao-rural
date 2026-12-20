import { describe, expect, it } from "vitest";
import { quadrants, toQuadrantPair, type PortalCtx } from "./portal";

/** Decisão 197: quadrantes de risco de base com a estação vizinha (RN-88). Q1..Q4 do backend → quadrantes do front. */
describe("risco de base no gateway (decisão 197)", () => {
  const pair = {
    province: "Cuanza Sul",
    windowId: "MILHO_NOV_MAR",
    direction: "SECA",
    reference: { pixelId: "AO-CSU-CELA-EEAC", stationName: "Cela EEAC", distanceKm: "0.0" },
    neighbour: { pixelId: "AO-CSU-CELA-BAMBUCA", stationName: "Cela Bambuca", distanceKm: "18.5" },
    totalSeasons: 32,
    quadrants: { Q1: 4, Q2: 1, Q3: 0, Q4: 27 },
    agreementPct: "96.9",
    missedLossRatePct: "20.0",
    seasons: [
      { season: "2013/14", referenceRainfallMm: "652.6", neighbourRainfallMm: "525.4", referencePayoutPct: "0", neighbourPayoutPct: "25", quadrant: "Q2" },
    ],
  };

  it("converte um par de estações", () => {
    const p = toQuadrantPair(pair, 0);
    expect(p.windowLabel).toBe("Milho");
    expect(p.distanceKm).toBe(18.5);
    expect(p.counts).toEqual({ PAGA_COM_PERDA: 4, NAO_PAGA_COM_PERDA: 1, PAGA_SEM_PERDA: 0, NAO_PAGA_SEM_PERDA: 27 });
    expect(p.seasons[0]).toEqual({
      season: "2013/14",
      referenceMm: 652.6,
      neighbourMm: 525.4,
      referencePct: 0,
      neighbourPct: 25,
      quadrant: "NAO_PAGA_COM_PERDA",
    });
  });

  it("lê o relatório com os pares e a limitação do método", async () => {
    const ctx = {
      token: "t",
      be: {
        get: async () => ({
          status: "CALCULADO",
          method: { label: "Estação vizinha", limitation: "Não é perda medida." },
          reference: { stationName: "Cela EEAC" },
          totalSeasons: 32,
          quadrants: pair.quadrants,
          pairs: [pair],
          ruleCode: "RN-88",
        }),
      },
    } as unknown as PortalCtx;
    const r = await quadrants(ctx, {});
    expect(r.status).toBe("CALCULADO");
    expect(r.pixelName).toBe("Cela EEAC");
    expect(r.counts.NAO_PAGA_COM_PERDA).toBe(1);
    expect(r.pairs).toHaveLength(1);
    expect(r.method?.limitation).toBe("Não é perda medida.");
  });
});
