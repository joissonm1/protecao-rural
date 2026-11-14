/**
 * Região coberta pela v0.2: Ombadja e Cuanhama (Cunene).
 * POLÍGONOS ILUSTRATIVOS (decisão 40): contornos simplificados à volta de Xangongo e Ondjiva,
 * não são os limites oficiais dos municípios. A API real deve usar os limites administrativos.
 */
import type { CoverageRegion, Municipio } from "../../types";

/** [lat, lon][] no sentido dos ponteiros do relógio. */
export const COVERAGE_REGIONS: CoverageRegion[] = [
  {
    municipio: "Ombadja",
    // À volta de Xangongo (-16,74 · 14,98) até à fronteira sul.
    polygon: [
      [-16.25, 14.35],
      [-16.3, 15.0],
      [-16.55, 15.32],
      [-17.05, 15.35],
      [-17.42, 15.3],
      [-17.42, 14.55],
      [-17.0, 14.3],
      [-16.55, 14.25],
    ],
  },
  {
    municipio: "Cuanhama",
    // À volta de Ondjiva (-17,07 · 15,73), a leste de Ombadja.
    polygon: [
      [-16.55, 15.32],
      [-16.5, 15.9],
      [-16.7, 16.35],
      [-17.1, 16.4],
      [-17.42, 16.2],
      [-17.42, 15.3],
      [-17.05, 15.35],
    ],
  },
];

/** Ray casting: ponto dentro do polígono (fronteiras contam como dentro só por acaso; ilustrativo). */
export function pointInPolygon(lat: number, lon: number, polygon: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [yi, xi] = polygon[i];
    const [yj, xj] = polygon[j];
    const crosses = yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi;
    if (crosses) inside = !inside;
  }
  return inside;
}

/** Município da lavra, ou null se estiver fora da região coberta (RN-02). */
export function municipioAt(lat: number, lon: number): Municipio | null {
  return COVERAGE_REGIONS.find((r) => pointInPolygon(lat, lon, r.polygon))?.municipio ?? null;
}

/**
 * Píxel CHIRPS ilustrativo (~0,05° ≈ 5 km) da lavra. O ponto da Dona Ndapandula dá "AGO-CUN-1187".
 */
export function pixelAt(lat: number, lon: number): string {
  const row = Math.floor((-16.0 - lat) / 0.05);
  const col = Math.floor((lon - 14.0) / 0.05);
  const n = 1187 + (row - 24) * 50 + (col - 21);
  return `AGO-CUN-${String(Math.max(n, 0)).padStart(4, "0")}`;
}
