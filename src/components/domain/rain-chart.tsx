"use client";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  type TooltipProps,
  XAxis,
  YAxis,
  type ReferenceLineProps,
} from "recharts";
import type { Mm } from "@/types";
import { formatMm } from "@/lib/format";
import { chartColors as c, colors } from "@/lib/tokens";

export type RainPoint = { date: string; measured: Mm | null; normal: Mm };

/** "12-01" → "1/12"; o último ponto da janela mostra-se como "31/3". */
const tickLabel = (d: string) => {
  const [m, day] = d.split("-").map(Number);
  return `${day}/${m}`;
};

const tickStyle = { fontSize: 11, fill: c.tick, fontFamily: "var(--font-sans)" };

/** Tooltip em pílula do aspecto `soft`: data e valor da chuva medida no ponto activo. */
function PillTooltip({ active, payload, tickFormatter }: TooltipProps<number, string> & { tickFormatter: (d: string) => string }) {
  const p = active ? payload?.find((x) => x.dataKey === "measured") : undefined;
  if (!p || p.value == null) return null;
  return (
    <div className="rounded-chip bg-text px-3 py-1.5 text-caption font-semibold whitespace-nowrap text-white shadow-overlay">
      {formatMm(p.value)} · {tickFormatter(String(p.payload?.date))}
    </div>
  );
}

function thresholdLabel(text: string, color: string): ReferenceLineProps["label"] {
  return { value: text, position: "insideBottomRight", fill: color, fontSize: 11, fontWeight: 600, offset: 6 };
}

/**
 * Duas séries por ponto, com os limiares T e E quando se passam (G2, G7).
 * Medida: linha contínua azul 3 px. Normal: tracejado cinza 2 px. T: tracejado âmbar. E: pontilhado vermelho.
 * No G2 são chuva acumulada vs normal; no G7 (sem limiares) "Principal vs confirmação" por época, com `markers`.
 */
export function RainChart({
  data,
  triggerMm,
  exitMm,
  height = 230,
  ariaLabel,
  measuredLabel = "Chuva medida",
  normalLabel = "Normal 1981–2024",
  tickFormatter = tickLabel,
  allTicks = false,
  markers,
  markerLabel,
  soft = true,
}: {
  data: RainPoint[];
  /** Sem os dois limiares, o gráfico não os desenha. */
  triggerMm?: Mm;
  exitMm?: Mm;
  height?: number;
  ariaLabel?: string;
  measuredLabel?: string;
  normalLabel?: string;
  /** Texto do eixo X a partir de `date`. Por defeito "12-01" → "1/12". */
  tickFormatter?: (date: string) => string;
  /** Mostrar um rótulo em cada ponto (por defeito só no dia 1 de cada mês e no fim). */
  allTicks?: boolean;
  /** Pontos (`date`) a assinalar com um anel vermelho, ex.: épocas em conflito (RN-36). */
  markers?: string[];
  markerLabel?: string;
  /** Decisão 59: área com gradiente suave sob a linha e tooltip em pílula (`false` = linha simples). */
  soft?: boolean;
}) {
  const hasLimits = triggerMm != null && exitMm != null;
  const last = [...data].reverse().find((p) => p.measured != null);
  const label =
    ariaLabel ??
    `Chuva acumulada ${last?.measured != null ? `termina em ${formatMm(last.measured)}` : "sem dados"}${hasLimits ? `; activação ${formatMm(triggerMm)}, saída ${formatMm(exitMm)}` : ""}.`;
  // Como no design: grelha de 100 em 100 até abaixo do maior valor; o limiar T fica logo acima da última linha.
  const top = Math.max(triggerMm ?? 0, ...data.map((p) => Math.max(p.normal, p.measured ?? 0)));
  const yMax = Math.floor(top / 100) * 100;
  const ticks = data
    .filter((p) => allTicks || p.date.endsWith("-01") || p === data[data.length - 1])
    .map((p) => p.date);

  return (
    <figure className="m-0 flex flex-col gap-3.5">
      <div role="img" aria-label={label} style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 20, right: allTicks ? 28 : 16, bottom: 0, left: -12 }}>
            {soft ? (
              <defs>
                <linearGradient id="rain-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={c.rain} stopOpacity={0.22} />
                  <stop offset="100%" stopColor={c.rain} stopOpacity={0} />
                </linearGradient>
              </defs>
            ) : null}
            <CartesianGrid vertical={false} stroke={c.grid} strokeDasharray={soft ? "3 5" : undefined} />
            <XAxis
              dataKey="date"
              ticks={ticks}
              tickFormatter={tickFormatter}
              tick={tickStyle}
              tickLine={false}
              axisLine={{ stroke: c.axis }}
              interval={0}
            />
            <YAxis
              domain={[0, Math.ceil((top + 10) / 10) * 10]}
              ticks={Array.from({ length: yMax / 100 + 1 }, (_, i) => i * 100)}
              tick={tickStyle}
              tickLine={false}
              axisLine={false}
              width={40}
            />
            {hasLimits ? (
              <>
                <ReferenceLine
                  y={triggerMm}
                  stroke={c.trigger}
                  strokeWidth={2}
                  strokeDasharray="6 4"
                  label={thresholdLabel(`Activação ${triggerMm} mm`, c.trigger)}
                />
                <ReferenceLine
                  y={exitMm}
                  stroke={c.exit}
                  strokeWidth={2}
                  strokeDasharray="2 4"
                  label={thresholdLabel(`Saída ${exitMm} mm`, c.exit)}
                />
              </>
            ) : null}
            <Line
              type="linear"
              dataKey="normal"
              stroke={c.normal}
              strokeWidth={2}
              strokeDasharray="5 4"
              dot={false}
              isAnimationActive={false}
            />
            {soft ? (
              <Area
                type="linear"
                dataKey="measured"
                stroke="none"
                fill="url(#rain-fill)"
                connectNulls={false}
                isAnimationActive={false}
                activeDot={false}
              />
            ) : null}
            {soft ? (
              <Tooltip
                cursor={{ stroke: c.axis, strokeDasharray: "3 4" }}
                content={<PillTooltip tickFormatter={tickFormatter} />}
                allowEscapeViewBox={{ x: false, y: true }}
                offset={14}
              />
            ) : null}
            <Line
              type="linear"
              dataKey="measured"
              stroke={c.rain}
              strokeWidth={soft ? 2.5 : 3}
              strokeLinecap="round"
              dot={false}
              activeDot={soft ? { r: 6, fill: c.rain, stroke: colors.surface, strokeWidth: 3 } : undefined}
              connectNulls={false}
              isAnimationActive={false}
            />
            {markers?.map((date) => {
              const p = data.find((x) => x.date === date);
              return p ? (
                <ReferenceDot key={date} x={date} y={((p.measured ?? p.normal) + p.normal) / 2} r={9} fill="none" stroke={c.exit} strokeWidth={2} />
              ) : null;
            })}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="flex flex-wrap gap-[18px] text-caption">
        <span className="flex items-center gap-1.5">
          <span className="w-4 border-t-[3px] border-chart-rain" aria-hidden />
          {measuredLabel}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-4 border-t-2 border-dashed border-chart-normal" aria-hidden />
          {normalLabel}
        </span>
        {markerLabel ? (
          <span className="flex items-center gap-1.5">
            <span className="size-3 rounded-full border-2 border-error" aria-hidden />
            {markerLabel}
          </span>
        ) : null}
      </figcaption>
    </figure>
  );
}
