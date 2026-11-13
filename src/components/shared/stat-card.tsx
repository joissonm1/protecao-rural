import type * as React from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/** Cartão de indicador (G2, G6): rótulo em maiúsculas, número grande tabular, linha de detalhe. */
export function StatCard({
  label,
  value,
  detail,
  icon,
  className,
}: {
  label: string;
  value: React.ReactNode;
  detail?: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("flex flex-col gap-2 p-[18px]", className)}>
      <div className="flex items-center justify-between">
        <span className="label-caps">{label}</span>
        {icon ? <span className="text-text-2 [&_svg]:size-[18px]">{icon}</span> : null}
      </div>
      <div className="tabular font-sans text-number leading-tight font-extrabold text-text">{value}</div>
      {detail ? <div className="text-small text-text-2">{detail}</div> : null}
    </Card>
  );
}
