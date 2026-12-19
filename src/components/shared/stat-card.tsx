import type * as React from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/**
 * Cartão de indicador (G2, G6): ícone em pastilha + rótulo discreto, número grande tabular,
 * unidade em cinza ao lado ("118,4" + "M Kz") e linha de detalhe (decisão 98).
 */
export function StatCard({
  label,
  value,
  unit,
  detail,
  icon,
  iconClassName = "text-primary",
  bar,
  className,
}: {
  label: string;
  value: React.ReactNode;
  unit?: string;
  detail?: React.ReactNode;
  icon?: React.ReactNode;
  iconClassName?: string;
  /** Barra de composição por baixo do número (decisão 170): partes com cor e nome, desenha-se ao entrar. */
  bar?: { value: number; label: string; className: string }[];
  className?: string;
}) {
  const total = bar?.reduce((a, b) => a + Math.max(0, b.value), 0) ?? 0;
  return (
    <Card className={cn("flex flex-col gap-3 p-6 transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-card motion-reduce:transition-none motion-reduce:hover:translate-y-0", className)}>
      <div className="flex items-center gap-3">
        {icon ? (
          <span
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-tile bg-surface-muted [&_svg]:size-5",
              iconClassName,
            )}
          >
            {icon}
          </span>
        ) : null}
        <span className="text-small font-medium text-text-2">{label}</span>
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className="tabular font-display text-[34px] leading-tight font-bold text-text">{value}</span>
        {unit ? <span className="font-medium text-text-2">{unit}</span> : null}
      </div>
      {bar && total > 0 ? (
        <div className="flex flex-col gap-2">
          <div className="stat-bar flex h-2 overflow-hidden rounded-full bg-surface-muted" role="img" aria-label={bar.map((b) => `${b.label}: ${b.value}`).join(", ")}>
            {bar.map((b) => (b.value > 0 ? <span key={b.label} className={cn("h-full first:rounded-l-full last:rounded-r-full", b.className)} style={{ width: `${(b.value / total) * 100}%` }} /> : null))}
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-caption text-text-2">
            {bar.map((b) => (
              <span key={b.label} className="inline-flex items-center gap-1.5">
                <span className={cn("size-2 rounded-[2px]", b.className)} aria-hidden />
                {b.label}
              </span>
            ))}
          </div>
        </div>
      ) : null}
      {detail ? <div className="text-small text-text-2">{detail}</div> : null}
    </Card>
  );
}
