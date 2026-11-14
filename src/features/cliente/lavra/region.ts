import type { CoverageRegion, Municipio } from "@/types";

/** Ponto dentro do polígono (ray casting). Só para mostrar o município; quem decide é a API (RN-02). */
function inside(lat: number, lon: number, polygon: [number, number][]) {
  let ok = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [yi, xi] = polygon[i]!;
    const [yj, xj] = polygon[j]!;
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) ok = !ok;
  }
  return ok;
}

export const municipioOf = (regions: CoverageRegion[], lat: number, lon: number): Municipio | null =>
  regions.find((r) => inside(lat, lon, r.polygon))?.municipio ?? null;

/** Centro aproximado das regiões (enquadramento inicial do mapa). */
export function regionsCenter(regions: CoverageRegion[]): [number, number] {
  const pts = regions.flatMap((r) => r.polygon);
  if (!pts.length) return [-16.9, 15.3];
  return [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length];
}
