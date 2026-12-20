"use client";

import { useMemo, useState } from "react";
import ReactECharts from "echarts-for-react";
import type { EChartsOption } from "echarts";
import { Card } from "@/components/ui/card";
import { useStationPrecipitation } from "@/lib/api";
import type { PrecipitationProvince, StationAnnualRow, StationMonthlyRow } from "@/types";

type Province = PrecipitationProvince;
type Dataset = { annual: StationAnnualRow[]; monthly: StationMonthlyRow[] };
const EMPTY: Dataset = { annual: [], monthly: [] };
const MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const chartText = "var(--color-text-2)";
const chartGrid = "var(--color-border-subtle)";
const chartColors = ["#2878c8", "#3b7a16", "#e19a32", "#8b5cf6", "#d45b65"];

function buildSeries(rows: Array<Record<string, number | null>>, key: string) {
  const stations = Object.keys(rows[0] ?? {}).filter((name) => name !== key);
  return stations.map((station, index) => ({
    name: station,
    type: "line" as const,
    smooth: true,
    connectNulls: false,
    showSymbol: false,
    symbolSize: 7,
    lineStyle: { width: 2.5 },
    itemStyle: { color: chartColors[index % chartColors.length] },
    data: rows.map((row) => row[station] ?? null),
  }));
}

function chartBase(): Partial<EChartsOption> {
  return {
    backgroundColor: "transparent",
    textStyle: { color: chartText, fontFamily: "var(--font-sans)" },
    animationDuration: 500,
    grid: { top: 42, right: 24, bottom: 24, left: 16, containLabel: true },
    tooltip: {
      trigger: "axis",
      backgroundColor: "var(--color-surface)",
      borderColor: "var(--color-border)",
      textStyle: { color: "var(--color-text)", fontSize: 12 },
      confine: true,
    },
    legend: { type: "scroll", top: 0, textStyle: { color: chartText, fontSize: 11 } },
    xAxis: {
      type: "category",
      axisLine: { lineStyle: { color: chartGrid } },
      axisTick: { show: false },
      axisLabel: { color: chartText, fontSize: 11 },
    },
    yAxis: {
      type: "value",
      min: 0,
      axisLabel: { color: chartText, fontSize: 11 },
      splitLine: { lineStyle: { color: chartGrid, type: "dashed" } },
    },
  };
}

/** G2 · histórico de precipitação das estações (PR #14). Os dados vêm da API, só para o Gestor (decisão 193). */
export function PrecipitationDashboard() {
  const [province, setProvince] = useState<Province>("cuanza-sul");
  const query = useStationPrecipitation(province);
  const dataset: Dataset = query.data ?? EMPTY;

  const annualOption = useMemo<EChartsOption>(() => ({
    ...chartBase(),
    xAxis: { ...chartBase().xAxis, data: dataset.annual.map((row) => String(row.Year)) },
    yAxis: { ...chartBase().yAxis, name: "mm", nameTextStyle: { color: chartText, padding: [0, 0, 8, 0] } },
    series: buildSeries(dataset.annual as Array<Record<string, number | null>>, "Year"),
    dataZoom: [{ type: "inside", zoomOnMouseWheel: true }],
  }), [dataset]);

  const monthlyOption = useMemo<EChartsOption>(() => ({
    ...chartBase(),
    xAxis: { ...chartBase().xAxis, data: MONTHS },
    yAxis: { ...chartBase().yAxis, name: "mm por mês", nameTextStyle: { color: chartText, padding: [0, 0, 8, 0] } },
    series: buildSeries(dataset.monthly as Array<Record<string, number | null>>, "Month"),
  }), [dataset]);

  const latest: StationAnnualRow = dataset.annual[dataset.annual.length - 1] ?? { Year: 0 };
  const stationNames = Object.keys(latest).filter((name) => name !== "Year");
  const ready = dataset.annual.length > 0;
  const latestValues = stationNames.map((station) => latest[station]).filter((value): value is number => typeof value === "number");
  const average = latestValues.length ? latestValues.reduce((sum, value) => sum + value, 0) / latestValues.length : 0;
  const highest = stationNames
    .map((station) => ({ station, value: latest[station] }))
    .filter((item): item is { station: string; value: number } => typeof item.value === "number")
    .sort((a, b) => b.value - a.value)[0];

  return (
    <section className="flex min-w-0 flex-col gap-4" aria-labelledby="precipitation-dashboard-title">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="label-caps">Monitorização climática</p>
          <h2 id="precipitation-dashboard-title" className="text-section font-semibold">Histórico de precipitação</h2>
          <p className="text-small text-text-2">Comparação dos registos anuais e do comportamento médio ao longo dos meses.</p>
        </div>
        <label className="flex flex-col gap-1 text-caption font-semibold text-text-2">
          Província
          <select
            value={province}
            onChange={(event) => setProvince(event.target.value as Province)}
            className="h-10 min-w-48 rounded-control border border-border bg-surface px-3 text-sm font-medium text-text outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <option value="cuanza-sul">Cuanza Sul</option>
            <option value="icolo-e-bengo">Icolo e Bengo</option>
          </select>
        </label>
      </div>

      {!ready ? (
        <Card className="p-5 text-sm text-text-2" role="status">
          {query.isPending ? "A carregar a chuva das estações…" : "A API ainda não devolve a chuva das estações desta província."}
        </Card>
      ) : (
      <>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card className="gap-1 p-4">
          <p className="text-caption text-text-2">Último ano disponível</p>
          <p className="tabular text-number font-semibold">{latest.Year}</p>
          <p className="text-caption text-text-2">{stationNames.length} estações no conjunto</p>
        </Card>
        <Card className="gap-1 p-4">
          <p className="text-caption text-text-2">Média anual entre estações</p>
          <p className="tabular text-number font-semibold">{average.toLocaleString("pt-PT", { maximumFractionDigits: 1 })} <span className="text-small font-normal">mm</span></p>
          <p className="text-caption text-text-2">Calculada para {latest.Year}</p>
        </Card>
        <Card className="gap-1 p-4">
          <p className="text-caption text-text-2">Maior registo no último ano</p>
          <p className="tabular text-number font-semibold">{highest ? highest.value.toLocaleString("pt-PT", { maximumFractionDigits: 1 }) + " mm" : "—"}</p>
          <p className="truncate text-caption text-text-2">{highest?.station ?? "Sem dados"}</p>
        </Card>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2">
        <Card className="min-w-0 gap-3 p-4 sm:p-5">
          <div>
            <h3 className="font-semibold">Precipitação anual acumulada</h3>
            <p className="text-caption text-text-2">Série histórica por estação · {dataset.annual[0]?.Year}–{latest.Year} · mm</p>
          </div>
          <ReactECharts option={annualOption} notMerge lazyUpdate style={{ height: 320, width: "100%" }} opts={{ renderer: "canvas" }} />
        </Card>
        <Card className="min-w-0 gap-3 p-4 sm:p-5">
          <div>
            <h3 className="font-semibold">Precipitação média mensal</h3>
            <p className="text-caption text-text-2">Chuva média de cada mês, em mm, por estação. Anos com mais de 10% dos dias em falta ficam de fora.</p>
          </div>
          <ReactECharts option={monthlyOption} notMerge lazyUpdate style={{ height: 320, width: "100%" }} opts={{ renderer: "canvas" }} />
        </Card>
      </div>
      <p className="text-caption text-text-2">
        Fonte: {query.data?.source ?? "INAMET"}, pela API. Uso interno da NOSSA: as séries não são publicadas fora do portal.
      </p>
      </>
      )}
    </section>
  );
}
