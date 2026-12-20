/**
 * Região coberta (decisão 174, viragem de 19/12/2026).
 *
 * - Cuanza Sul, ACTIVA: o backend só aceita lavras a menos de 20 km de uma estação de referência do INAMET com
 *   série para o produto (Anexo A.1/A.4, `referenceRadiusKm` da cache `cuanza_sul_inamet_1991_2025.json`). Por isso a
 *   zona coberta é um círculo de 20 km à volta de cada estação: Cela EEAC e Cela Bambuca (Cela), Gabela (Amboim) e
 *   Mussende (estação virtual). O Calulo fica de fora (série com sazonalidade invertida).
 * - Icolo e Bengo, ACTIVA desde 20/12 (decisão 176): mandioca, banana e citrinos contra o excesso de chuva e as
 *   cheias (Março e Abril), com a mesma regra dos 20 km à volta das estações do INAMET de Quiminha (Catete) e Zango
 *   (cache `icolo_bengo_inamet_1991_2025.json` do backend).
 * - `EM_BREVE` continua suportado para anunciar uma província antes de o backend publicar o produto; hoje não há
 *   nenhuma.
 *
 * Isto é geografia, não valores do produto: limites, janela, capital e taxa continuam a vir da API (regra 1).
 * Quem decide se a lavra está coberta é sempre a API (RN-02); o mapa só ajuda a marcar o ponto.
 */
import type { CoverageRegion, Municipio, Provincia } from "../../types";

/** Raio de referência das estações (km), igual ao do backend. */
export const REFERENCE_RADIUS_KM = 20;

/** Estações de referência, com as coordenadas das caches do backend. */
export const REFERENCE_POINTS = [
  { id: "AO-CSU-CELA-EEAC", name: "Cela EEAC", municipio: "Cela", provincia: "Cuanza Sul", lat: -11.281739, lon: 14.99707 },
  { id: "AO-CSU-CELA-BAMBUCA", name: "Cela Bambuca", municipio: "Cela", provincia: "Cuanza Sul", lat: -11.116667, lon: 15.016667 },
  { id: "AO-CSU-GABELA", name: "Gabela", municipio: "Amboim", provincia: "Cuanza Sul", lat: -10.861794, lon: 14.3591 },
  { id: "AO-CSU-MUSSENDE", name: "Mussende (estação virtual)", municipio: "Mussende", provincia: "Cuanza Sul", lat: -10.520278, lon: 16.0125 },
  { id: "AO-ICB-QUIMINHA", name: "Quiminha", municipio: "Catete", provincia: "Icolo e Bengo", lat: -9.05535, lon: 13.755722 },
  { id: "AO-ICB-ZANGO", name: "Zango", municipio: "Zango", provincia: "Icolo e Bengo", lat: -9.076019, lon: 13.422231 },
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

/** Uma zona por estação: círculo de 20 km. */
export const COVERAGE_REGIONS: CoverageRegion[] = REFERENCE_POINTS.map(
  (p): CoverageRegion => ({
    municipio: p.municipio,
    provincia: p.provincia,
    status: "ACTIVA",
    referencePoint: p.name,
    polygon: circle(p.lat, p.lon, REFERENCE_RADIUS_KM),
  }),
);

/** Zonas onde já se pode contratar. */
export const ACTIVE_REGIONS = COVERAGE_REGIONS.filter((r) => r.status === "ACTIVA");

/** Frase da cobertura para os ecrãs de lavra fora da região. */
export const COVERAGE_TEXT = "Cela, Amboim e Mussende, no Cuanza Sul, e Catete e Zango, no Icolo e Bengo";

/** Frase de uma zona em preparação (`EM_BREVE`). Hoje não há nenhuma. */
export const SOON_TEXT = "O seguro ainda está em preparação nesta zona";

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
