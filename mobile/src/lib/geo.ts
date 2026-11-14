import type { CoverageRegion, Municipio } from "@shared/types";

/** Ray casting. `polygon` em [lat, lon] (como GET /farms/regions). */
export function pointInPolygon(lat: number, lon: number, polygon: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [yi, xi] = polygon[i];
    const [yj, xj] = polygon[j];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Município coberto que contém o ponto (só para orientar; quem decide é a API, RN-02). */
export function regionAt(lat: number, lon: number, regions: CoverageRegion[]): Municipio | null {
  return regions.find((r) => pointInPolygon(lat, lon, r.polygon))?.municipio ?? null;
}

/** Centro aproximado de uma região (média dos vértices): ponto inicial do mapa. */
export function centroid(polygon: [number, number][]): { lat: number; lon: number } {
  const n = polygon.length || 1;
  return {
    lat: polygon.reduce((s, p) => s + p[0], 0) / n,
    lon: polygon.reduce((s, p) => s + p[1], 0) / n,
  };
}

/** -17.2134 → "-17,21" */
export const formatCoord = (v: number) => (Math.round(v * 100) / 100).toFixed(2).replace(".", ",");
