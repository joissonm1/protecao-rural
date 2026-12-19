/**
 * Região coberta (decisão 159): Ombadja e Cuanhama no Cunene (Produto A, seca) e Matala e Quipungo na Huíla (Produto B,
 * excesso de chuva). São as duas províncias com dados no backend; Icolo e Bengo fica de fora até haver dados.
 * POLÍGONOS ILUSTRATIVOS (decisão 40): contornos simplificados à volta de Xangongo e Ondjiva,
 * não são os limites oficiais dos municípios. A API real deve usar os limites administrativos.
 */
import type { CoverageRegion, Municipio, Provincia } from "../../types";

/** [lat, lon][] no sentido dos ponteiros do relógio. */
export const COVERAGE_REGIONS: CoverageRegion[] = [
  {
    municipio: "Ombadja",
    provincia: "Cunene",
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

/** Província de um município coberto. */
export function provinciaOf(m: Municipio): Provincia {
  return COVERAGE_REGIONS.find((r) => r.municipio === m)?.provincia ?? "Cunene";
}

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
