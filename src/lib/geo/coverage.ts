/**
 * Região coberta (decisão 174, viragem de 19/12/2026).
 *
 * - Cuanza Sul, ACTIVA: o backend só aceita lavras a menos de 20 km de uma estação de referência do INAMET com
 *   série para o produto (Anexo A.1/A.4, `referenceRadiusKm` da cache `cuanza_sul_inamet_1991_2025.json`). Por isso a
 *   zona coberta é um círculo de 20 km à volta de cada estação: Cela EEAC e Cela Bambuca (Cela), Gabela (Amboim) e
 *   Mussende (estação virtual). O Calulo fica de fora (série com sazonalidade invertida).
 * - Icolo e Bengo, EM_BREVE: mandioca, banana e citrinos contra excesso de chuva e cheias. Ainda não há estações,
 *   produto nem dados no backend, por isso o mapa mostra a zona mas não deixa contratar. POLÍGONO ILUSTRATIVO
 *   (decisão 40): um contorno simplificado à volta de Catete, não são os limites oficiais da província.
 *
 * Isto é geografia, não valores do produto: limites, janela, capital e taxa continuam a vir da API (regra 1).
 * Quem decide se a lavra está coberta é sempre a API (RN-02); o mapa só ajuda a marcar o ponto.
 */
import type { CoverageRegion, Municipio, Provincia } from "../../types";

/** Raio de referência das estações (km), igual ao do backend. */
export const REFERENCE_RADIUS_KM = 20;

/** Estações de referência do Cuanza Sul, com as coordenadas da cache do backend. */
export const REFERENCE_POINTS = [
  { id: "AO-CSU-CELA-EEAC", name: "Cela EEAC", municipio: "Cela", lat: -11.281739, lon: 14.99707 },
  { id: "AO-CSU-CELA-BAMBUCA", name: "Cela Bambuca", municipio: "Cela", lat: -11.116667, lon: 15.016667 },
  { id: "AO-CSU-GABELA", name: "Gabela", municipio: "Amboim", lat: -10.861794, lon: 14.3591 },
  { id: "AO-CSU-MUSSENDE", name: "Mussende (estação virtual)", municipio: "Mussende", lat: -10.520278, lon: 16.0125 },
] as const;

/** Círculo de `km` à volta de um ponto, como polígono [lat, lon][] (aproximação local, chega para desenhar). */
function circle(lat: number, lon: number, km: number, n = 36): [number, number][] {
  const dLat = km / 110.574;
  const dLon = km / (111.32 * Math.cos((lat * Math.PI) / 180));
  return Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n;
    return [Math.round((lat + dLat * Math.sin(a)) * 1e5) / 1e5, Math.round((lon + dLon * Math.cos(a)) * 1e5) / 1e5];
  });
}

/** [lat, lon][] no sentido dos ponteiros do relógio. */
export const COVERAGE_REGIONS: CoverageRegion[] = [
  ...REFERENCE_POINTS.map(
    (p): CoverageRegion => ({
      municipio: p.municipio,
      provincia: "Cuanza Sul",
      status: "ACTIVA",
      referencePoint: p.name,
      polygon: circle(p.lat, p.lon, REFERENCE_RADIUS_KM),
    }),
  ),
  {
    municipio: "Icolo e Bengo",
    provincia: "Icolo e Bengo",
    status: "EM_BREVE",
    plannedCrops: ["Mandioca", "Banana", "Citrinos"],
    // À volta de Catete (-9,11 · 13,70), entre o rio Bengo e o Cuanza. Ilustrativo.
    polygon: [
      [-8.78, 13.42],
      [-8.72, 13.85],
      [-8.85, 14.3],
      [-9.25, 14.42],
      [-9.68, 14.2],
      [-9.72, 13.75],
      [-9.45, 13.4],
      [-9.1, 13.3],
    ],
  },
];

/** Zonas onde já se pode contratar. */
export const ACTIVE_REGIONS = COVERAGE_REGIONS.filter((r) => r.status === "ACTIVA");

/** Frase da cobertura para os ecrãs de lavra fora da região. */
export const COVERAGE_TEXT = "Cela, Amboim e Mussende, no Cuanza Sul";

/** Frase da província em preparação. */
export const SOON_TEXT = "Icolo e Bengo (mandioca, banana e citrinos, contra o excesso de chuva) está em preparação";

/** Província de um município coberto (texto do backend quando não é conhecido). */
export function provinciaOf(m: Municipio): Provincia {
  return COVERAGE_REGIONS.find((r) => r.municipio === m)?.provincia ?? "Cuanza Sul";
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

/** Zona (activa ou em breve) que contém o ponto; as activas primeiro. */
export function regionAt(lat: number, lon: number, regions: CoverageRegion[] = COVERAGE_REGIONS): CoverageRegion | null {
  const sorted = [...regions].sort((a, b) => (a.status === b.status ? 0 : a.status === "ACTIVA" ? -1 : 1));
  return sorted.find((r) => pointInPolygon(lat, lon, r.polygon)) ?? null;
}

/** Município da lavra, ou null se estiver fora da região onde já se pode contratar (RN-02). */
export function municipioAt(lat: number, lon: number): Municipio | null {
  const r = regionAt(lat, lon);
  return r?.status === "ACTIVA" ? r.municipio : null;
}

/** Nome do ponto de medição a partir do `pixelId` do backend (ex.: "AO-CSU-GABELA" → «Gabela»). */
export function referencePointName(pixelId: string | null | undefined): string | undefined {
  return REFERENCE_POINTS.find((p) => p.id === pixelId)?.name;
}
