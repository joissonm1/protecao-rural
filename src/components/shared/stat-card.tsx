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
