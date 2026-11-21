/**
 * Dados fictícios da v0.3 (19/11): segunda opinião, indicadores, quatro quadrantes, carteira em stress,
 * hierarquia de fontes, perfil do campo (GGPEN) e produtos A/B. Não representam estatísticas da NOSSA nem do INAMET.
 */
import { payoutKz, payoutPct } from "@/components/domain/payout";
import type {
  DemoProduct,
  EvidenceIndicator,
  FarmProfile,
  LandUse,
  PortfolioStress,
  ProductCatalogItem,
  Quadrant,
  QuadrantSeason,
  QuadrantsReport,
  SecondOpinionFlag,
  SourceHierarchy,
  StressScenario,
} from "@/types";
import { POLICIES_TOTAL, dashboard, policyDetail, product } from "./data";
import { EXIT_MM, POLICY_PREFIX, PRODUCT_ID, SEASON_START_YEAR, TRIGGER_MM, claimId } from "./constants";

/* ---------- Épocas do backtest, por ano ---------- */

/**
 * Distribui as épocas do backtest pelos anos 1981/82 … 2024/25 com a permutação fixa da decisão 47
 * (a mesma do histórico do cliente), de modo que 195,3 mm cai em 2018/19. ILUSTRATIVO.
 */
export function backtestBySeason(rain: number[], seasonStartYear: number = SEASON_START_YEAR) {
  const total = rain.length;
  const firstYear = seasonStartYear + 1 - total + 6;
  const at = seasonStartYear - firstYear;
  return rain
    .map((rainMm, i) => {
      const k = (at + 7 * i) % total;
      const y = firstYear + k;
      return { k, season: `${y}/${String(y + 1).slice(2)}`, rainMm };
    })
    .sort((a, b) => a.k - b.k);
}

/* ---------- Os quatro quadrantes ---------- */

/** Paga ou não × houve perda ou não. */
export function classifyQuadrant(paid: boolean, loss: boolean): Quadrant {
  if (paid) return loss ? "PAGA_COM_PERDA" : "PAGA_SEM_PERDA";
  return loss ? "NAO_PAGA_COM_PERDA" : "NAO_PAGA_SEM_PERDA";
}

/** Há perda quando o NDVI fica 12% ou mais abaixo do normal. Proxy imperfeito (nota do relatório). */
export const LOSS_THRESHOLD_PCT = -12;

/** Épocas com anomalia fixa: a seca documentada de 2018/19 teve perda (coerente com o perfil do campo e o painel). */
const NDVI_OVERRIDE: Record<string, number> = { "2018/19": -18 };

/**
 * Anomalia do NDVI de cada época, ILUSTRATIVA: segue a chuva, mais um desvio fixo (±25) que representa
 * o que a chuva medida não explica (relevo, escoamento, pragas). Desenhada para a demonstração mostrar
 * os quatro quadrantes: não é uma medição.
 */
export function ndviAnomaly(rainMm: number, k: number, season?: string): number {
  if (season && season in NDVI_OVERRIDE) return NDVI_OVERRIDE[season];
  const base = ((rainMm - 330) / 330) * 45;
  const noise = (((k * 13) % 11) - 5) * 5;
  return Math.round(base + noise);
}

export function buildQuadrants(rain: number[], triggerMm: number, productId: string, pixelName: string): QuadrantsReport {
  const seasons: QuadrantSeason[] = backtestBySeason(rain).map(({ k, season, rainMm }) => {
    const ndviAnomalyPct = ndviAnomaly(rainMm, k, season);
    const paid = rainMm < triggerMm;
    const loss = ndviAnomalyPct <= LOSS_THRESHOLD_PCT;
    return { season, rainMm, paid, ndviAnomalyPct, loss, quadrant: classifyQuadrant(paid, loss) };
  });
  const counts: Record<Quadrant, number> = { PAGA_COM_PERDA: 0, PAGA_SEM_PERDA: 0, NAO_PAGA_COM_PERDA: 0, NAO_PAGA_SEM_PERDA: 0 };
  for (const s of seasons) counts[s.quadrant] += 1;
  return {
    productId,
    pixelName,
    lossThresholdPct: LOSS_THRESHOLD_PCT,
    counts,
    seasons,
    note: "O NDVI é um proxy de perda e é imperfeito. O relevo (encostas que escoam, baixas que acumulam) pode afastar a chuva medida do que a lavra sente.",
  };
}

export const quadrants = buildQuadrants(product.backtest.seasonRainMm, TRIGGER_MM, PRODUCT_ID, product.backtest.pixelName);

/* ---------- Carteira em stress (G10) ---------- */

/** Retenção ilustrativa: a NOSSA fica com pagamentos até 150% do prémio total; o resto vai a resseguro. */
export const RETENTION_PCT = 150;
const pct1 = (v: number) => Math.round(v * 10) / 10;

export function buildStress(args: {
  productId: string;
  exposedCapital: number;
  premiums: { total: number; farmers: number; sponsor: number };
  rain: number[];
  triggerMm: number;
  exitMm: number;
  retentionPct?: number;
}): PortfolioStress {
  const { exposedCapital, premiums, rain, triggerMm, exitMm } = args;
  const retentionPct = args.retentionPct ?? RETENTION_PCT;
  const retention = Math.floor((premiums.total * retentionPct) / 100);
  const scenario = (id: StressScenario["id"], label: string, season: string, rainMm: number, payout: number): StressScenario => ({
    id,
    label,
    season,
    rainMm,
    payout,
    lossRatioWithSubsidyPct: pct1((payout / premiums.total) * 100),
    lossRatioWithoutSubsidyPct: pct1((payout / premiums.farmers) * 100),
    reinsuranceNeeded: Math.max(0, payout - retention),
  });
  const bySeason = backtestBySeason(rain);
  const worst = bySeason.reduce((a, b) => (b.rainMm < a.rainMm ? b : a));
  const worstPayout = payoutKz(exposedCapital, worst.rainMm, triggerMm, exitMm);
  // Média histórica: soma das percentagens pagas em cada época, repartida pelas épocas.
  const meanPct = rain.reduce((acc, mm) => acc + payoutPct(mm, triggerMm, exitMm), 0) / rain.length;
  const meanPayout = Math.floor(exposedCapital * meanPct);
  return {
    productId: args.productId,
    exposedCapital,
    premiums,
    retentionPct,
    scenarios: [
      scenario("PIOR_ANO", "Pior ano do histórico", worst.season, worst.rainMm, worstPayout),
      scenario("ANO_MEDIO", `Média das ${rain.length} épocas`, `${bySeason[0].season} a ${bySeason[bySeason.length - 1].season}`, 0, meanPayout),
    ],
    note: "A série é a do backtest de Ondjiva e a retenção de 150% do prémio é um exemplo, a confirmar com a NOSSA. Sem subsídio, só o prémio dos agricultores entra na conta.",
  };
}

export const stress = buildStress({
  productId: PRODUCT_ID,
  exposedCapital: dashboard.exposedCapital,
  premiums: { total: dashboard.premiums.total, farmers: dashboard.premiums.farmers, sponsor: dashboard.premiums.sponsorReceivable },
  rain: product.backtest.seasonRainMm,
  triggerMm: TRIGGER_MM,
  exitMm: EXIT_MM,
});

/* ---------- Indicadores de evidência e segunda opinião ---------- */

const INDICATORS: Record<string, EvidenceIndicator[]> = {
  stress3: [
    { key: "SPI3", label: "SPI de 3 meses", value: "−1,3", normal: "0 (−1 ou menos é seco)", stress: true, hint: "Seco para a zona nos últimos 3 meses." },
    { key: "CDD", label: "Dias secos seguidos", value: "34 dias", normal: "21 dias", stress: true, hint: "Um período seco longo pode estar escondido na chuva total." },
    { key: "P30", label: "Chuva em 30 dias", value: "92 mm", normal: "96 mm", stress: false, hint: "Perto do normal." },
    { key: "NDVI", label: "Vegetação (NDVI)", value: "−11% face ao normal", normal: "0%", stress: true, hint: "A vegetação está pior do que a chuva sugere." },
  ],
  calm: [
    { key: "SPI3", label: "SPI de 3 meses", value: "0,2", normal: "0 (−1 ou menos é seco)", stress: false, hint: "Normal para a zona." },
    { key: "CDD", label: "Dias secos seguidos", value: "18 dias", normal: "21 dias", stress: false, hint: "Sem período seco longo." },
    { key: "P30", label: "Chuva em 30 dias", value: "101 mm", normal: "96 mm", stress: false, hint: "Perto do normal." },
    { key: "NDVI", label: "Vegetação (NDVI)", value: "+2% face ao normal", normal: "0%", stress: false, hint: "Vegetação normal." },
  ],
};

export const indicatorsFor = (policyId: string): EvidenceIndicator[] =>
  policyId.endsWith("000215") ? INDICATORS.stress3 : INDICATORS.calm;

export const secondOpinionFlags: Record<string, SecondOpinionFlag> = {
  [claimId(215)]: {
    claimId: claimId(215),
    rule: "RN-85",
    k: 2,
    n: 4,
    contributing: ["SPI3", "CDD", "NDVI"],
    uncertainty: {
      level: "MEDIA",
      text: "Média: o histórico tem poucas épocas parecidas e o NDVI mede a vegetação, não a perda. Pode ser um falso alarme.",
    },
    suggestion:
      "A chuva ficou acima do mínimo para receber, mas 3 de 4 indicadores mostram stress. Veja as evidências antes de decidir; a sinalização não altera o valor.",
  },
};

/* ---------- Hierarquia de fontes (G7) ---------- */

export const hierarchy: SourceHierarchy = {
  decision: {
    decided: true,
    sourceName: "Fonte combinada nacional: estação INAMET a ≤ 15 km com ≥ 90% de dias válidos, senão CHIRPS v3 corrigido",
    note: "Decidido no backend (RN-35, doc 04 §2). Substituição: CHIRPS v3 final → preliminar → ERA5-Land corrigido; se cair na confirmação, vai para o Operador.",
  },
  tiers: [
    { tier: "ANCORA", sourceId: "inamet-ondjiva", name: "Estações INAMET", what: "Chuva diária validada, 1990–2025", status: "A_PEDIR_ACESSO", note: "Dados só para este desafio: repositório privado." },
    { tier: "COMBINADA", sourceId: "chirps-v3", name: "CHIRPS v3 corrigido com as estações", what: "Fonte combinada, ~5 km, desde 1981", status: "EM_DIA", note: "CHIRPS v3 (a v2 termina após Dezembro de 2026)." },
    { tier: "CONFIRMACAO", sourceId: "era5-land", name: "ERA5-Land", what: "Confirmação independente, ~9 km (Copernicus Climate Data Store), corrigida por mapeamento de quantis", status: "ATRASADO", note: "Atraso dentro do previsto (RN-34)." },
    { tier: "EVIDENCIA", sourceId: "ggpen-tech-agro", name: "GGPEN Tech-Agro · vegetação e áreas agrícolas", what: "NDVI (≥ 0,66 muito saudável · < 0,33 alguma deficiência), uso do solo, cultura e área", status: "A_PEDIR_ACESSO", note: "Evidência, nunca gatilho (RN-35). Acesso por pedir ao GGPEN." },
  ],
  independenceNote:
    "CHIRPS, ARC2 e TAMSAT usam estimativas por infravermelho e podem errar de forma correlacionada: só contam como confirmação independente depois de confirmado na documentação (RN-35).",
};

/* ---------- Perfil do campo e áreas agrícolas (GGPEN) ---------- */

const policyNumber = (id: string) => Number(id.slice(-6));

/** Aceita qualquer número da carteira (1 a 1 248). Alguns casos da fila (140, 215, 233) não estão na lista do G4, mas têm lavra. */
const isPortfolioPolicy = (id: string) => id.startsWith(POLICY_PREFIX) && policyNumber(id) >= 1 && policyNumber(id) <= POLICIES_TOTAL;

export function landUseFor(policyId: string): LandUse | undefined {
  if (!isPortfolioPolicy(policyId)) return undefined;
  const areaHa = policyDetail(policyId)?.farm.areaHa ?? 1.5;
  const n = policyNumber(policyId);
  const base = { policyId, declaredAreaHa: areaHa, declaredCrop: "Massango", source: "GGPEN · Tech-Agro (dados fictícios)" };
  if (n % 11 === 0) return { ...base, status: "SEM_DADOS", estimatedAreaHa: null, estimatedCrop: null, note: "Sem imagem útil nesta época (nuvens). Acesso ao GGPEN por confirmar." };
  if (n % 9 === 0)
    return { ...base, status: "DIVERGE", estimatedAreaHa: Math.round(areaHa * 1.8 * 10) / 10, estimatedCrop: "Milho", note: "A área e a cultura estimadas divergem do declarado. O Operador deve confirmar (RN-03, RN-06)." };
  const factor = 0.9 + ((n % 5) * 0.05);
  return { ...base, status: "COERENTE", estimatedAreaHa: Math.round(areaHa * factor * 10) / 10, estimatedCrop: "Massango", note: "Coerente com o declarado." };
}

export function farmProfileFor(policyId: string): FarmProfile | undefined {
  const landUse = landUseFor(policyId);
  if (!landUse) return undefined;
  const n = policyNumber(policyId);
  const rain = product.backtest.seasonRainMm;
  const below = rain.filter((mm) => mm < TRIGGER_MM).length;
  // A apólice 215 é o caso da segunda opinião (3 de 4 indicadores em stress): o perfil tem de ser coerente com isso.
  const risk: FarmProfile["riskLevel"] = n === 215 ? "ALTO" : n % 3 === 0 ? "ALTO" : n % 3 === 1 ? "MEDIO" : "BAIXO";
  const seasons = ["2013/14", "2014/15", "2015/16", "2016/17", "2017/18", "2018/19"];
  const vegetation = seasons.map((season, i) => ({ season, ndviPeakAnomalyPct: i === 5 ? -18 : ((n + i * 5) % 9) - 4 }));
  const word = { BAIXO: "baixo", MEDIO: "médio", ALTO: "alto" }[risk];
  return {
    policyId,
    riskLevel: risk,
    summary: `Risco ${word}: a vegetação desta lavra costuma seguir a chuva, e em ${below} de ${rain.length} épocas a chuva ficou abaixo do mínimo para receber. É evidência, não decide pagamentos.`,
    vegetation,
    seasonsBelowTrigger: { below, total: rain.length },
    landUse,
  };
}

/* ---------- Produtos A e B (G9) ---------- */

export const catalog: ProductCatalogItem[] = [
  {
    id: PRODUCT_ID,
    name: "Produto A · Seguro de seca massango",
    pilot: true,
    region: "Cunene · Ombadja e Cuanhama",
    crop: "Massango",
    direction: "SECA",
    windowLabel: "1/12 – 31/3",
    limitsLabel: `Começa a pagar abaixo de ${TRIGGER_MM} mm; paga tudo com ${EXIT_MM} mm ou menos`,
    note: "Produto piloto da plataforma.",
  },
  {
    id: "PRD-EXEMPLO-B",
    name: "Produto B · exemplo",
    pilot: false,
    region: "Huíla · Quipungo e Matala (exemplo)",
    crop: "Milho (exemplo)",
    direction: "EXCESSO",
    windowLabel: "1/1 – 31/3",
    limitsLabel: "Começa a pagar acima de 520 mm; paga tudo com 680 mm ou mais",
    note: "Exemplo fictício, só para mostrar a generalidade por configuração. Região, cultura e direcção por decidir (RN-87).",
  },
];

const demoProduct = { activeId: PRODUCT_ID };

export function getDemoProduct(): DemoProduct {
  return { active: catalog.find((p) => p.id === demoProduct.activeId) ?? catalog[0], available: catalog };
}

export function setDemoProduct(productId: string): DemoProduct | undefined {
  if (!catalog.some((p) => p.id === productId)) return undefined;
  demoProduct.activeId = productId;
  return getDemoProduct();
}

export const resetDemoProduct = () => {
  demoProduct.activeId = PRODUCT_ID;
};
