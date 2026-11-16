import type * as React from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/**
 * Cartão de indicador (G2, G6): rótulo em maiúsculas + ícone, número de 30 px tabular,
 * unidade em cinza ao lado ("118,4" + "M Kz") e linha de detalhe.
 */
export function StatCard({
  label,
  value,
  unit,
  detail,
  icon,
  iconClassName = "text-primary",
  className,
  soft = false,
}: {
  label: string;
  value: React.ReactNode;
  unit?: string;
  detail?: React.ReactNode;
  icon?: React.ReactNode;
  iconClassName?: string;
  className?: string;
  /** Aspecto do painel (decisão 59): cartão soft, rótulo discreto, ícone em pastilha e número mais leve. */
  soft?: boolean;
}) {
  if (soft) {
    return (
      <Card soft className={cn("flex flex-col gap-3 p-6", className)}>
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
  return (
    <Card className={cn("flex flex-col gap-2 p-[18px]", className)}>
      <div className="flex items-center justify-between">
        <span className="label-caps">{label}</span>
        {icon ? <span className={cn("[&_svg]:size-[18px]", iconClassName)}>{icon}</span> : null}
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className="tabular font-display text-[30px] leading-tight font-extrabold text-text">{value}</span>
        {unit ? <span className="font-semibold text-text-2">{unit}</span> : null}
      </div>
      {detail ? <div className="text-small text-text-2">{detail}</div> : null}
    </Card>
  );
}
