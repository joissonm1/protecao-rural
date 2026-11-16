import type * as React from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/**
 * Cartão de indicador (G2, G6): ícone em pastilha + rótulo discreto, número grande tabular,
 * unidade em cinza ao lado ("118,4" + "M Kz") e linha de detalhe (decisão 59).
 */
export function StatCard({
  label,
  value,
  unit,
  detail,
  icon,
  iconClassName = "text-primary",
  className,
}: {
  label: string;
  value: React.ReactNode;
  unit?: string;
  detail?: React.ReactNode;
  icon?: React.ReactNode;
  iconClassName?: string;
  className?: string;
}) {
  return (
    <Card className={cn("flex flex-col gap-3 p-6", className)}>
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
      {detail ? <div className="text-small text-text-2">{detail}</div> : null}
    </Card>
  );
}
