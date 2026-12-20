"use client";
import { useChartMotion } from "@/lib/use-reduced-motion";
import {
  Bar,
  BarChart,
  Cell,
  LabelList,
  ResponsiveContainer,
  XAxis,
} from "recharts";
import { statusLabel } from "@/components/shared";
import { formatInt } from "@/lib/format";
import { colors } from "@/lib/tokens";
import type { PaymentStatus, StatusTotal } from "@/types";

type LabelProps = {
  x?: number | string;
  y?: number | string;
  width?: number | string;
  index?: number;
  value?: number | string;
};

/** Gráfico de barras de "Pagamentos por estado": barras neutras e uma destacada (a maior), com balão em cima. */
export function PaymentsBars({ rows }: { rows: StatusTotal<PaymentStatus>[] }) {
  const chartMotion = useChartMotion();
  const data = rows.map((r) => ({
    name: statusLabel("payment", r.status),
    count: r.count,
  }));
  const top = data.reduce(
    (best, r, i) => (r.count > data[best].count ? i : best),
    0,
  );

  const balloon = ({ x = 0, y = 0, width = 0, index, value }: LabelProps) => {
    if (index !== top) return null;
    const cx = Number(x) + Number(width) / 2;
    const text = formatInt(Number(value));
    const w = text.length * 8 + 22;
    return (
      <g>
        <rect
          x={cx - w / 2}
          y={Number(y) - 34}
          width={w}
          height={26}
          rx={13}
          fill={colors.text}
        />
        <text
          x={cx}
          y={Number(y) - 17}
          textAnchor="middle"
          fontSize={12}
          fontWeight={700}
          fill={colors.surface}
        >
          {text}
        </text>
      </g>
    );
  };

  return (
    <div aria-hidden className="h-[150px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 38, right: 4, bottom: 0, left: 4 }}
          barCategoryGap="22%"
        >
          <XAxis
            dataKey="name"
            tickLine={false}
            axisLine={false}
            tick={{
              fontSize: 11,
              fill: colors.text2,
              fontFamily: "var(--font-sans)",
            }}
          />
          <Bar
            dataKey="count"
            radius={[14, 14, 4, 4]}
            maxBarSize={48}
            minPointSize={5}
            {...chartMotion}
          >
            {data.map((r, i) => (
              <Cell
                key={r.name}
                fill={i === top ? colors.chartRain : colors.border}
              />
            ))}
            <LabelList dataKey="count" content={balloon} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
