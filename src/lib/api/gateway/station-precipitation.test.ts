import { describe, expect, it } from "vitest";
import { stationPrecipitation, type PortalCtx } from "./portal";

/** Decisão 193: o G2 lê a chuva das estações da API; o gateway converte a lista por estação em linhas por ano e mês. */
describe("chuva das estações no gateway (decisão 193)", () => {
  it("converte estações em linhas por ano e por mês", async () => {
    let asked = "";
    const ctx = {
      token: "t",
      be: {
        get: async (path: string) => {
          asked = path;
          return {
            sourceCode: "INAMET",
            datasetVersion: "v1",
            provinces: [
              {
                key: "cuanza-sul",
                stations: [
                  { name: "Gabela", annual: [{ year: 2024, mm: "900.0", valid: true }, { year: 2025, mm: "850.5", valid: true }], monthlyMean: [{ month: 1, mm: "120.3", years: 30 }] },
                  { name: "Mussende", annual: [{ year: 2024, mm: null, valid: false }, { year: 2025, mm: "700.0", valid: true }], monthlyMean: [] },
                ],
              },
            ],
          };
        },
      },
    } as unknown as PortalCtx;
    const r = await stationPrecipitation(ctx, "cuanza-sul");
    expect(asked).toBe("/admin/stations/precipitation?province=cuanza-sul");
    expect(r.stations).toEqual(["Gabela", "Mussende"]);
    expect(r.annual).toEqual([
      { Year: 2024, Gabela: 900, Mussende: null },
      { Year: 2025, Gabela: 850.5, Mussende: 700 },
    ]);
    expect(r.monthly).toHaveLength(12);
    expect(r.source).toBe("INAMET · v1");
    expect(r.monthly[0]).toEqual({ Month: 1, Gabela: 120.3, Mussende: null });
  });
});
