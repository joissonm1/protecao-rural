"use client";
import { useChartMotion } from "@/lib/use-reduced-motion";
import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, XAxis, YAxis } from "recharts";
import type { RainDekad } from "@/types";
import { chartColors as c } from "@/lib/tokens";

const tick = { fontSize: 11, fill: c.tick, fontFamily: "var(--font-sans)" };

/** Chuva por década (barras) e normal (tracejado), C6. Décadas ainda sem dados ficam vazias. */
export function DekadChart({ dekads }: { dekads: RainDekad[] }) {
  const chartMotion = useChartMotion();
  const data = dekads.map((d) => ({ label: d.label, rain: d.rainMm, normal: d.normalMm }));
  const measured = dekads.filter((d) => d.rainMm !== null);
  return (
    <figure className="m-0">
      <div
        role="img"
        aria-label={`Chuva por década: ${measured.map((d) => `${d.label} ${d.rainMm} mm (normal ${d.normalMm})`).join("; ") || "ainda sem dados"}`}
        className="h-[200px] w-full"
      >
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: -24 }}>
            <CartesianGrid vertical={false} stroke={c.grid} />
            <XAxis dataKey="label" tick={tick} tickLine={false} axisLine={{ stroke: c.axis }} interval={2} />
            <YAxis tick={tick} tickLine={false} axisLine={false} width={48} />
            <Bar dataKey="rain" fill={c.rain} radius={[3, 3, 0, 0]} {...chartMotion} />
            <Line dataKey="normal" stroke={c.normal} strokeWidth={2} strokeDasharray="5 4" dot={false} type="monotone" {...chartMotion} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="flex flex-wrap gap-4 px-1 pt-2 text-caption">
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="size-3 rounded-[3px] bg-chart-rain" />
          Chuva medida
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="w-4 border-t-2 border-dashed border-text-2" />
          Normal
        </span>
      </figcaption>
    </figure>
  );
}
