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

/** Zona (activa primeiro, depois em breve) que contém o ponto. Só orienta; quem decide é a API (RN-02). */
export function zoneAt(lat: number, lon: number, regions: CoverageRegion[]): CoverageRegion | null {
  const hit = regions.filter((r) => pointInPolygon(lat, lon, r.polygon));
  return hit.find((r) => r.status === "ACTIVA") ?? hit[0] ?? null;
}

/** Município coberto (zona activa) que contém o ponto. */
export function regionAt(lat: number, lon: number, regions: CoverageRegion[]): Municipio | null {
  const z = zoneAt(lat, lon, regions);
  return z?.status === "ACTIVA" ? z.municipio : null;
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
