import cuanzaAnnual from "@/data/datasets/cuanza-sul/precipitacao_anual_acumulada.json";
import cuanzaMonthly from "@/data/datasets/cuanza-sul/precipitacao_media_mensal.json";
import icoloAnnual from "@/data/datasets/Icolo-e-Bengo/precipitacao_anual_acumulada.json";
import icoloMonthly from "@/data/datasets/Icolo-e-Bengo/precipitacao_media_mensal.json";
import type { AngolaProvinceId } from "@/data/angolaProvinces";

export type AnnualRow = { Year: number; [station: string]: number | null };
export type MonthlyRow = { Month: number; [station: string]: number };

export interface ProvincePrecipitation {
  annual: AnnualRow[];
  monthly: MonthlyRow[];
  stations: string[];
}

export interface StationStat {
  station: string;
  latest: number | null;
  mean: number;
  min: { year: number; value: number };
  max: { year: number; value: number };
}

export interface PrecipitationSummary {
  firstYear: number;
  lastYear: number;
  /** Média anual entre estações no último ano com dados. */
  latestAverage: number | null;
  /** Média de longo prazo (todos os anos, todas as estações). */
  longTermAverage: number;
  highestLatest: { station: string; value: number } | null;
  wettestYear: { year: number; value: number };
  driestYear: { year: number; value: number };
  stationStats: StationStat[];
  /** Média por ano entre estações (para o gráfico). */
  yearlyAverage: { year: number; value: number | null }[];
  /** Média por mês entre estações (valor médio do dataset). */
  monthlyAverage: number[];
}

/** Datasets em src/data/datasets que têm estatísticas por província. */
const PRECIPITATION_BY_PROVINCE: Partial<Record<AngolaProvinceId, { annual: AnnualRow[]; monthly: MonthlyRow[] }>> = {
  "AO-ICB": { annual: icoloAnnual as AnnualRow[], monthly: icoloMonthly as MonthlyRow[] },
  "AO-CUS": { annual: cuanzaAnnual as AnnualRow[], monthly: cuanzaMonthly as MonthlyRow[] },
};

const mean = (values: number[]) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0);
const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

export function getProvincePrecipitation(id: AngolaProvinceId): ProvincePrecipitation | null {
  const entry = PRECIPITATION_BY_PROVINCE[id];
  if (!entry || entry.annual.length === 0) return null;
  const stations = Object.keys(entry.annual[0]).filter((k) => k !== "Year");
  return { ...entry, stations };
}

export function summarizePrecipitation(data: ProvincePrecipitation): PrecipitationSummary {
  const { annual, monthly, stations } = data;

  const yearlyAverage = annual.map((row) => {
    const values = stations.map((s) => row[s]).filter(isNum);
    return { year: row.Year, value: values.length ? mean(values) : null };
  });
  const withValue = yearlyAverage.filter((y): y is { year: number; value: number } => y.value !== null);

  const latestRow = [...annual].reverse().find((row) => stations.some((s) => isNum(row[s]))) ?? annual[annual.length - 1];
  const latestValues = stations
    .map((station) => ({ station, value: latestRow[station] }))
    .filter((item): item is { station: string; value: number } => isNum(item.value));

  const stationStats = stations.map<StationStat>((station) => {
    const points = annual
      .map((row) => ({ year: row.Year, value: row[station] }))
      .filter((p): p is { year: number; value: number } => isNum(p.value));
    const sorted = [...points].sort((a, b) => a.value - b.value);
    return {
      station,
      latest: isNum(latestRow[station]) ? (latestRow[station] as number) : null,
      mean: mean(points.map((p) => p.value)),
      min: sorted[0] ?? { year: 0, value: 0 },
      max: sorted[sorted.length - 1] ?? { year: 0, value: 0 },
    };
  });

  const byValue = [...withValue].sort((a, b) => a.value - b.value);
  const monthlyAverage = Array.from({ length: 12 }, (_, i) => {
    const row = monthly.find((m) => m.Month === i + 1);
    return row ? mean(stations.map((s) => row[s]).filter(isNum)) : 0;
  });

  return {
    firstYear: annual[0].Year,
    lastYear: latestRow.Year,
    latestAverage: latestValues.length ? mean(latestValues.map((v) => v.value)) : null,
    longTermAverage: mean(withValue.map((y) => y.value)),
    highestLatest: [...latestValues].sort((a, b) => b.value - a.value)[0] ?? null,
    wettestYear: byValue[byValue.length - 1] ?? { year: 0, value: 0 },
    driestYear: byValue[0] ?? { year: 0, value: 0 },
    stationStats,
    yearlyAverage,
    monthlyAverage,
  };
}
