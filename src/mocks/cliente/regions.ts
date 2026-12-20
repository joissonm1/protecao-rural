/**
 * Região coberta do BACKEND SIMULADO (MSW, só testes e `NEXT_PUBLIC_API_MOCKING=enabled`). O mock reproduz o piloto
 * antigo do Cunene e da Huíla (decisão 159), com os seus próprios números, para os testes de aritmética continuarem a
 * valer. A cobertura real (Cuanza Sul, decisão 174) vive em src/lib/geo/coverage.ts e é a que a API real usa.
 */
import type { CoverageRegion, Municipio, Provincia } from "../../types";
import { pointInPolygon } from "../../lib/geo/coverage";

export { pointInPolygon };

/** [lat, lon][] no sentido dos ponteiros do relógio. */
export const COVERAGE_REGIONS: CoverageRegion[] = [
  {
    municipio: "Ombadja",
    provincia: "Cunene",
    status: "ACTIVA",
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
    provincia: "Cunene",
    status: "ACTIVA",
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
  {
    municipio: "Matala",
    provincia: "Huíla",
    status: "ACTIVA",
    // À volta da Matala (-14,73 · 15,03), ao longo do Cunene.
    polygon: [
      [-14.3, 14.8],
      [-14.3, 15.5],
      [-14.75, 15.65],
      [-15.2, 15.45],
      [-15.2, 14.8],
    ],
  },
  {
    municipio: "Quipungo",
    provincia: "Huíla",
    status: "ACTIVA",
    // À volta de Quipungo (-14,82 · 14,55), a oeste da Matala.
    polygon: [
      [-14.35, 14.2],
      [-14.3, 14.8],
      [-15.2, 14.8],
      [-15.25, 14.3],
      [-14.85, 14.1],
    ],
  },
];

/** Frase da cobertura para os ecrãs de lavra fora da região. */

export const COVERAGE_TEXT = "Ombadja e Cuanhama, no Cunene, e Matala e Quipungo, na Huíla";

export function provinciaOf(m: Municipio): Provincia {
  return COVERAGE_REGIONS.find((r) => r.municipio === m)?.provincia ?? "Cunene";
}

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
