"use client";
import { useMemo } from "react";
import ReactECharts from "echarts-for-react";
import type { EChartsOption } from "echarts";
import type { AngolaProvince } from "@/data/angolaProvinces";
import { useStationPrecipitation } from "@/lib/api";
import { PRECIPITATION_PROVINCE, summarizePrecipitation, toProvincePrecipitation } from "./province-data";

const PRIMARY = "#143057"; // --color-primary-deep (azul NOSSA)
const MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const STATION_COLORS = [PRIMARY, "#2878c8", "#3b7a16", "#e19a32", "#d45b65"];
const TEXT = "#5b6b82";
const GRID = "#e7eee3";

const fmt = (v: number | null | undefined, digits = 1) =>
  v == null ? "—" : v.toLocaleString("pt-PT", { maximumFractionDigits: digits });

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-card border border-border-subtle bg-surface-muted/50 p-3">
      <p className="text-caption text-text-2">{label}</p>
      <p className="tabular text-number font-semibold text-primary-deep">{value}</p>
      {hint ? <p className="truncate text-caption text-text-2">{hint}</p> : null}
    </div>
  );
}

/** Conteúdo do sheet: chuva das estações da província clicada, lida da API (decisão 193). */
export function ProvinceSheetBody({ province }: { province: AngolaProvince }) {
  const key = PRECIPITATION_PROVINCE[province.id] ?? null;
  const query = useStationPrecipitation(key);
  const data = useMemo(() => toProvincePrecipitation(query.data), [query.data]);
  const summary = useMemo(() => (data ? summarizePrecipitation(data) : null), [data]);

  const annualOption = useMemo<EChartsOption | null>(() => {
    if (!data) return null;
    return {
      backgroundColor: "transparent",
      textStyle: { color: TEXT },
      grid: { top: 36, right: 12, bottom: 24, left: 8, containLabel: true },
      tooltip: { trigger: "axis", confine: true, textStyle: { fontSize: 12 } },
      legend: { type: "scroll", top: 0, textStyle: { color: TEXT, fontSize: 11 } },
      xAxis: {
        type: "category",
        data: data.annual.map((r) => String(r.Year)),
        axisTick: { show: false },
        axisLine: { lineStyle: { color: GRID } },
        axisLabel: { color: TEXT, fontSize: 10 },
      },
      yAxis: {
        type: "value",
        min: 0,
        axisLabel: { color: TEXT, fontSize: 10 },
        splitLine: { lineStyle: { color: GRID, type: "dashed" } },
      },
      series: data.stations.map((station, i) => ({
        name: station,
        type: "line" as const,
        smooth: true,
        showSymbol: false,
        connectNulls: false,
        lineStyle: { width: 2.2 },
        itemStyle: { color: STATION_COLORS[i % STATION_COLORS.length] },
        data: data.annual.map((r) => r[station] ?? null),
      })),
    };
  }, [data]);

  const monthlyOption = useMemo<EChartsOption | null>(() => {
    if (!summary) return null;
    return {
      backgroundColor: "transparent",
      textStyle: { color: TEXT },
      grid: { top: 12, right: 12, bottom: 24, left: 8, containLabel: true },
      tooltip: { trigger: "axis", confine: true, textStyle: { fontSize: 12 } },
      xAxis: {
        type: "category",
        data: MONTHS,
        axisTick: { show: false },
        axisLine: { lineStyle: { color: GRID } },
        axisLabel: { color: TEXT, fontSize: 10 },
      },
      yAxis: {
        type: "value",
        min: 0,
        axisLabel: { color: TEXT, fontSize: 10 },
        splitLine: { lineStyle: { color: GRID, type: "dashed" } },
      },
      series: [
        {
          name: "Valor médio",
          type: "bar" as const,
          barMaxWidth: 18,
          itemStyle: { color: PRIMARY, borderRadius: [3, 3, 0, 0] },
          data: summary.monthlyAverage.map((v) => Number(v.toFixed(2))),
        },
      ],
    };
  }, [summary]);

  if (key && query.isPending) {
    return <p className="text-sm text-text-2" role="status">A carregar a chuva das estações…</p>;
  }
  if (!data || !summary || !annualOption || !monthlyOption) {
    return (
      <div className="rounded-card border border-dashed border-border bg-surface-muted/50 p-5 text-sm text-text-2">
        <p className="font-semibold text-text">Sem dados de estações</p>
        <p className="mt-1">
          {key
            ? `A API ainda não devolve a chuva das estações de ${province.name}.`
            : `A carteira não tem estações de referência em ${province.name}. Há dados para o Cuanza Sul e o Icolo e Bengo.`}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <section aria-label="Resumo de precipitação" className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold text-text">
          Precipitação · {summary.firstYear}–{summary.lastYear}
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <Stat
            label={`Média anual em ${summary.lastYear}`}
            value={`${fmt(summary.latestAverage)} mm`}
            hint={`${data.stations.length} estações`}
          />
          <Stat label="Média de longo prazo" value={`${fmt(summary.longTermAverage)} mm`} hint="Todas as estações" />
          <Stat
            label="Ano mais chuvoso"
            value={`${summary.wettestYear.year}`}
            hint={`${fmt(summary.wettestYear.value)} mm (média)`}
          />
          <Stat
            label="Ano mais seco"
            value={`${summary.driestYear.year}`}
            hint={`${fmt(summary.driestYear.value)} mm (média)`}
          />
        </div>
      </section>

      <section aria-label="Precipitação anual acumulada" className="flex flex-col gap-1">
        <h3 className="text-sm font-semibold text-text">Precipitação anual acumulada (mm)</h3>
        <ReactECharts option={annualOption} style={{ height: 230, width: "100%" }} notMerge />
      </section>

      <section aria-label="Comportamento médio mensal" className="flex flex-col gap-1">
        <h3 className="text-sm font-semibold text-text">Comportamento médio mensal</h3>
        <ReactECharts option={monthlyOption} style={{ height: 180, width: "100%" }} notMerge />
      </section>

      <section aria-label="Estações" className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold text-text">Estações</h3>
        <div className="overflow-x-auto rounded-card border border-border-subtle">
          <table className="w-full min-w-[420px] text-left text-xs">
            <thead className="bg-surface-muted text-text-2">
              <tr>
                <th className="px-3 py-2 font-semibold">Estação</th>
                <th className="px-3 py-2 text-right font-semibold">{summary.lastYear}</th>
                <th className="px-3 py-2 text-right font-semibold">Média</th>
                <th className="px-3 py-2 text-right font-semibold">Mín.</th>
                <th className="px-3 py-2 text-right font-semibold">Máx.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {summary.stationStats.map((s) => (
                <tr key={s.station}>
                  <td className="px-3 py-2 font-medium text-text">{s.station}</td>
                  <td className="tabular px-3 py-2 text-right">{fmt(s.latest)}</td>
                  <td className="tabular px-3 py-2 text-right">{fmt(s.mean)}</td>
                  <td className="tabular px-3 py-2 text-right">
                    {fmt(s.min.value)} <span className="text-text-2">({s.min.year})</span>
                  </td>
                  <td className="tabular px-3 py-2 text-right">
                    {fmt(s.max.value)} <span className="text-text-2">({s.max.year})</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-caption text-text-2">Valores anuais em mm. Fonte: {query.data?.source ?? "INAMET"}, pela API (uso interno da NOSSA).</p>
      </section>
    </div>
  );
}
