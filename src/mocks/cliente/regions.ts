/** Região coberta: vive em src/lib/geo/coverage.ts (usada também com a API real). */
export { COVERAGE_REGIONS, COVERAGE_TEXT, municipioAt, pointInPolygon, provinciaOf } from "../../lib/geo/coverage";

/**
 * Píxel CHIRPS ilustrativo (~0,05° ≈ 5 km) da lavra. O ponto da Dona Ndapandula dá "AGO-CUN-1187".
 */
export function pixelAt(lat: number, lon: number): string {
  const row = Math.floor((-16.0 - lat) / 0.05);
  const col = Math.floor((lon - 14.0) / 0.05);
  const n = 1187 + (row - 24) * 50 + (col - 21);
  return `AGO-CUN-${String(Math.max(n, 0)).padStart(4, "0")}`;
}
