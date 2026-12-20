import { RadioTower, Satellite, Wind, type LucideIcon } from "lucide-react";
import { StatusBadge } from "@/components/shared";
import { Card } from "@/components/ui/card";
import { formatDateTime, formatInt } from "@/lib/format";
import type { DataSource } from "@/types";

const ICON: Record<DataSource["role"], LucideIcon> = {
  PRINCIPAL: Satellite,
  CONFIRMACAO: Wind,
  REFERENCIA: RadioTower,
};

/** Cartão de uma fonte do G7: estado, última recolha, atraso e dias válidos. */
export function SourceCard({ s }: { s: DataSource }) {
  const Icon = ICON[s.role];
  const coverage = s.validDays
    ? Math.round((s.validDays.valid / s.validDays.total) * 100)
    : null;
  return (
    <Card className="flex flex-[1_1_300px] flex-col gap-3 p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-control bg-info-bg text-info">
            <Icon className="size-[18px]" aria-hidden />
          </span>
          <span>
            <strong>{s.name}</strong>
            <br />
            <span className="text-caption text-text-2">{s.description}</span>
          </span>
        </span>
        <StatusBadge kind="source" status={s.status} />
      </div>
      <dl className="tabular m-0 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-sm">
        <dt className="text-text-2">Última recolha</dt>
        <dd className="m-0">
          {s.lastIngestAt ? formatDateTime(s.lastIngestAt) : "n/d"}
        </dd>
        <dt className="text-text-2">Atraso</dt>
        <dd className="m-0">
          {s.delayDays != null
            ? `${s.delayDays} ${s.delayDays === 1 ? "dia" : "dias"}`
            : "n/d"}
        </dd>
        <dt className="text-text-2">Dias válidos</dt>
        <dd className="m-0">
          {s.validDays && coverage != null
            ? `${coverage}% (${formatInt(s.validDays.valid)}/${formatInt(s.validDays.total)})`
            : "n/d"}
        </dd>
      </dl>
      <p className="text-small text-text-2">{s.note}</p>
    </Card>
  );
}
