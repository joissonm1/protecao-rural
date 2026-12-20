import Link from "next/link";
import { paySide, productHeading } from "@/lib/copy/direction";
import { CircleCheck, Download, Hourglass, Lock, Clock } from "lucide-react";
import type { ClientPolicy } from "@/types";
import { formatKz } from "@/lib/format";
import { cn } from "@/lib/utils";
import { dateShort, dayMonthShort } from "./format";
import { formatNumber } from "@/lib/format";

const STATUS = {
  ACTIVA: {
    label: "Activa",
    icon: CircleCheck,
    cls: "bg-accent text-primary-hover",
  },
  PENDENTE_PAGAMENTO: {
    label: "Pendente pagamento",
    icon: Hourglass,
    cls: "bg-warning-bg text-warning-fg",
  },
  EM_ANALISE: {
    label: "Em análise",
    icon: Clock,
    cls: "bg-info-bg text-info-fg",
  },
  ENCERRADA: {
    label: "Encerrada",
    icon: Lock,
    cls: "bg-neutral-bg text-text-2",
  },
  CANCELADA: {
    label: "Cancelada",
    icon: Lock,
    cls: "bg-neutral-bg text-text-2",
  },
} as const;

/** Selo do estado da apólice sobre o cartão azul (ícone + palavra; verde só sobre azul). */
export function PolicyStatusOnBlue({
  status,
}: {
  status: ClientPolicy["status"];
}) {
  const s = STATUS[status];
  const Icon = s.icon;
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-chip px-2.5 text-caption font-semibold",
        s.cls,
      )}
    >
      <Icon className="size-3.5" aria-hidden />
      {s.label}
    </span>
  );
}

export const farmLabel = (p: ClientPolicy) =>
  `${p.farm.municipio} · ${formatNumber(p.farm.areaHa, p.farm.areaHa % 1 ? 1 : 0)} ha`;

/** Cartão azul da apólice (C5) com capital, cobertura, lavra e limite. */
export function PolicyCard({
  policy,
  heading,
}: {
  policy: ClientPolicy;
  heading?: string;
}) {
  heading ??= productHeading(policy.direction, policy.crop);
  return (
    <section
      aria-label="Apólice"
      className="flex flex-col gap-2.5 rounded-2xl bg-primary px-4 py-3.5 text-white"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-caption font-semibold tracking-[.06em] uppercase">
          {heading}
        </span>
        <PolicyStatusOnBlue status={policy.status} />
      </div>
      <div className="font-display text-[17px] font-extrabold tabular">
        {policy.id}
      </div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-small">
        <div>
          <dt className="text-primary-tint">Capital</dt>
          <dd className="text-[15px] font-bold tabular">
            {formatKz(policy.capital)}
          </dd>
        </div>
        <div>
          <dt className="text-primary-tint">Cobertura</dt>
          <dd className="text-[15px] font-bold tabular">
            {dayMonthShort(policy.windowStart)} –{" "}
            {dayMonthShort(policy.windowEnd)}
          </dd>
        </div>
        <div>
          <dt className="text-primary-tint">Lavra</dt>
          <dd className="text-[15px] font-bold">{farmLabel(policy)}</dd>
        </div>
        <div>
          <dt className="text-primary-tint">
            Recebe {paySide(policy.direction)} de
          </dt>
          <dd className="text-[15px] font-bold tabular">
            {formatNumber(policy.triggerMm, policy.triggerMm % 1 ? 1 : 0)} mm
          </dd>
        </div>
      </dl>
    </section>
  );
}

/** Resumo da apólice ao lado (≥ 1024 px e início desktop). */
export function PolicyAside({ policy }: { policy: ClientPolicy }) {
  return (
    <section
      aria-label="Apólice"
      className="flex flex-col gap-3 rounded-2xl bg-primary p-5 text-white"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-caption font-semibold tracking-[.06em] uppercase">
          Apólice
        </span>
        <PolicyStatusOnBlue status={policy.status} />
      </div>
      <div className="font-display text-[20px] font-extrabold tabular">
        {policy.id}
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3.5 gap-y-2 text-sm tabular">
        <dt className="text-primary-tint">Capital</dt>
        <dd className="m-0 font-bold">{formatKz(policy.capital)}</dd>
        <dt className="text-primary-tint">Pagou</dt>
        <dd className="m-0">
          {policy.premium.farmerPaid ? formatKz(policy.premium.farmer) : "n/d"}{" "}
          · patrocinador {formatKz(policy.premium.sponsor)}
        </dd>
        <dt className="text-primary-tint">Cobertura</dt>
        <dd className="m-0">
          {dateShort(policy.windowStart)} – {dateShort(policy.windowEnd)}
        </dd>
        <dt className="text-primary-tint">Lavra</dt>
        <dd className="m-0">
          {farmLabel(policy)} · {policy.crop.toLowerCase()}
        </dd>
      </dl>
      <Link
        href={`/apolices/${policy.id}/imprimir`}
        className="mt-1.5 inline-flex min-h-12 items-center justify-center gap-2 rounded-control bg-surface px-5 font-semibold text-primary hover:bg-primary-tint"
      >
        <Download className="size-4" aria-hidden />
        Descarregar PDF
      </Link>
    </section>
  );
}
