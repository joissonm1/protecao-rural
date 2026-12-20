/**
 * Contorno da lavra (decisão 186): o agricultor toca nos cantos da lavra e os pontos unem-se numa área. Daqui saem
 * o centro, que é o ponto enviado à API (quem decide a cobertura continua a ser a API, RN-02), e a área em hectares,
 * que preenche o campo «Área (ha)». Aproximação plana local: chega para lavras de poucos quilómetros.
 */
export type LatLon = { lat: number; lon: number };

const M_PER_DEG_LAT = 110_574;

function toXY(points: LatLon[]): { x: number; y: number }[] {
  const lat0 = points.reduce((a, p) => a + p.lat, 0) / points.length;
  const kx = 111_320 * Math.cos((lat0 * Math.PI) / 180);
  return points.map((p) => ({ x: p.lon * kx, y: p.lat * M_PER_DEG_LAT }));
}

/** Área em hectares (fórmula do laço); 0 com menos de 3 pontos. */
export function outlineAreaHa(points: LatLon[]): number {
  if (points.length < 3) return 0;
  const xy = toXY(points);
  let s = 0;
  for (let i = 0, j = xy.length - 1; i < xy.length; j = i++)
    s += xy[j].x * xy[i].y - xy[i].x * xy[j].y;
  return Math.abs(s) / 2 / 10_000;
}

/** Centro da área (centróide do polígono); com 1 ou 2 pontos, a média. Arredondado a 5 casas (≈1 m). */
export function outlineCentre(points: LatLon[]): LatLon | null {
  if (!points.length) return null;
  const r = (v: number) => Math.round(v * 1e5) / 1e5;
  const mean = {
    lat: r(points.reduce((a, p) => a + p.lat, 0) / points.length),
    lon: r(points.reduce((a, p) => a + p.lon, 0) / points.length),
  };
  if (points.length < 3) return mean;
  let a = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const f = points[j].lon * points[i].lat - points[i].lon * points[j].lat;
    a += f;
    cx += (points[j].lon + points[i].lon) * f;
    cy += (points[j].lat + points[i].lat) * f;
  }
  if (Math.abs(a) < 1e-12) return mean;
  return { lat: r(cy / (3 * a)), lon: r(cx / (3 * a)) };
}

/** Área para o campo do formulário: «2,4» (uma casa decimal, mínimo 0,1). */
export function areaText(ha: number): string {
  return Math.max(0.1, Math.round(ha * 10) / 10)
    .toFixed(1)
    .replace(".", ",");
}

/** Aumenta ou diminui a área à volta do centro (decisão 188): `factor` 1,1 = 10% maior em cada direcção. */
export function scaleOutline(points: LatLon[], factor: number): LatLon[] {
  const c = outlineCentre(points);
  if (!c || points.length < 3) return points;
  const r = (v: number) => Math.round(v * 1e5) / 1e5;
  return points.map((p) => ({ lat: r(c.lat + (p.lat - c.lat) * factor), lon: r(c.lon + (p.lon - c.lon) * factor) }));
}
