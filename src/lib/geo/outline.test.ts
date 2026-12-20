import { describe, expect, it } from "vitest";
import { areaText, outlineAreaHa, outlineCentre, scaleOutline } from "./outline";

// Quadrado de ~100 m × 100 m perto da Cela (1 ha).
const lat = -11.28;
const dLat = 100 / 110_574;
const dLon = 100 / (111_320 * Math.cos((lat * Math.PI) / 180));
const square = [
  { lat, lon: 15 },
  { lat, lon: 15 + dLon },
  { lat: lat + dLat, lon: 15 + dLon },
  { lat: lat + dLat, lon: 15 },
];

describe("contorno da lavra", () => {
  it("calcula a área em hectares", () => {
    expect(outlineAreaHa(square)).toBeCloseTo(1, 2);
    expect(outlineAreaHa(square.slice(0, 2))).toBe(0);
  });
  it("põe o centro no meio", () => {
    const c = outlineCentre(square)!;
    expect(c.lat).toBeCloseTo(lat + dLat / 2, 4);
    expect(c.lon).toBeCloseTo(15 + dLon / 2, 4);
  });
  it("escreve a área para o formulário", () => {
    expect(areaText(1.04)).toBe("1,0");
    expect(areaText(0.01)).toBe("0,1");
  });
  it("aumenta e diminui a área à volta do centro", () => {
    expect(outlineAreaHa(scaleOutline(square, 2))).toBeCloseTo(4, 1);
    expect(outlineAreaHa(scaleOutline(square, 0.5))).toBeCloseTo(0.25, 2);
  });
});
