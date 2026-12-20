import { describe, expect, it } from "vitest";
import { toFarm } from "./client";

const base = {
  id: "f1",
  lat: -11.28,
  lon: 15,
  declaredAreaHa: "2.00",
  declaredCrop: "Milho",
  municipality: "Cela",
  province: "Cuanza Sul",
  pixelId: "AO-CSU-CELA-EEAC",
  createdAt: "2026-12-20T00:00:00Z",
};

describe("contorno da lavra no gateway (decisão 186)", () => {
  it("lê o contorno guardado pelo backend", () => {
    const outline = [
      { lat: -11.28, lon: 15 },
      { lat: -11.28, lon: 15.001 },
      { lat: -11.279, lon: 15.001 },
    ];
    expect(toFarm({ ...base, outline }).outline).toEqual(outline);
  });
  it("ignora contornos ausentes, curtos ou com pontos inválidos", () => {
    expect(toFarm(base).outline).toBeUndefined();
    expect(
      toFarm({
        ...base,
        outline: [{ lat: 1, lon: 2 }, { lat: "x", lon: 3 }, null],
      }).outline,
    ).toBeUndefined();
  });
});
