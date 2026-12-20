"use client";
import type * as React from "react";
import Link from "next/link";
import { FarmProfileCard } from "@/components/domain/farm-profile-card";
import { Timeline } from "@/components/domain/timeline";
import { StatusBadge } from "@/components/shared";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button-custom";
import { Card } from "@/components/ui/card";
import { usePolicy, usePolicyOutlook } from "@/lib/api";
import { referencePointName } from "@/lib/geo/coverage";
import { RainOutlookCard } from "@/components/domain/rain-outlook";
import { formatDate, formatInt, formatKz, formatNumber } from "@/lib/format";
import type { Policy } from "@/types";
import { OfficialPdfButton } from "@/components/domain/official-pdf-button";

/** Previsão da apólice (RN-85, decisão 175): só quando a API a tem para a estação da lavra. */
function PolicyForecast({ id }: { id: string }) {
  const q = usePolicyOutlook(id);
  if (!q.data) return null;
  return (
    <RainOutlookCard
      o={q.data}
      audience="portal"
      title="Previsão até ao fim da época"
      className="rounded-card bg-surface-muted p-4"
    />
  );
}

/**
 * Detalhe da apólice (G4). Um único componente: no painel lateral da lista (`panel`)
 * e na página `/gestor/carteira/[id]` (`page`). Só muda o atalho para abrir a página.
 */
export function PolicyDetail({
  id,
  variant,
}: {
  id: string | undefined;
  variant: "panel" | "page";
}) {
  const { data: p, isPending, isError, error, refetch } = usePolicy(id);

  if (!id) {
    return (
      <Card className="p-5 text-sm text-text-2" aria-label="Detalhe da apólice">
        Escolha uma apólice na lista.
      </Card>
    );
  }
  if (isPending) {
    return (
      <Card
        className="p-5 text-sm text-text-2"
        aria-busy
        aria-label="Detalhe da apólice"
      >
        A carregar a apólice…
      </Card>
    );
  }
  if (isError) {
    return (
      <Alert tone="err">
        {error.message || "Não foi possível carregar a apólice."}{" "}
        <button
          type="button"
          className="cursor-pointer font-semibold underline"
          onClick={() => refetch()}
        >
          Tentar de novo
        </button>
      </Alert>
    );
  }
  return <PolicyDetailCard p={p} variant={variant} />;
}

function PolicyDetailCard({
  p,
  variant,
}: {
  p: Policy;
  variant: "panel" | "page";
}) {
  const { premium: pr } = p;
  const rows: [string, React.ReactNode][] = [
    ["Cliente", `${p.clientName} · ${p.clientPhone}`],
    [
      "Lavra",
      `${p.municipio} · ${formatNumber(p.farm.areaHa)} ha · ${formatNumber(p.farm.lat, 2)} / ${formatNumber(p.farm.lon, 2)}`,
    ],
    [
      "Estação",
      <span key="px">
        {referencePointName(p.pixel) ?? "n/d"} <span className="font-mono text-caption text-text-2">{p.pixel}</span>
      </span>,
    ],
    ["Capital", formatKz(p.capital)],
    [
      "Prémio",
      `${formatKz(pr.total)} · agricultor ${formatInt(pr.farmer)} ${pr.farmerPaid ? "pago" : "a pagar"} · patrocinador ${formatInt(pr.sponsor)} ${pr.sponsorPaid ? "recebido" : "a receber"}`,
    ],
    ["Produto", `${p.productName ? `${p.productName} · ` : ""}${p.productVersion} (congelada)`],
    ["Emitida", formatDate(p.issuedAt)],
  ];

  return (
    <Card className="flex flex-col gap-3.5 p-5" aria-label="Detalhe da apólice">
      <div className="flex items-center justify-between">
        <span className="label-caps">Detalhe</span>
        <StatusBadge kind="policy" status={p.status} />
      </div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-display tabular text-[20px] font-extrabold text-primary">
          {p.id}
        </p>
        {variant === "panel" ? (
          <Link
            href={`/gestor/carteira/${p.id}`}
            className="text-small font-semibold"
          >
            Abrir página
          </Link>
        ) : null}
      </div>
      <dl className="tabular m-0 grid grid-cols-[auto_1fr] gap-x-3.5 gap-y-2 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-text-2">{k}</dt>
            <dd className="m-0">{v}</dd>
          </div>
        ))}
      </dl>
      <FarmProfileCard
        policyId={p.id}
        compact={variant === "panel"}
        className="bg-surface-muted shadow-none"
      />
      {p.status === "ACTIVA" ? <PolicyForecast id={p.id} /> : null}
      <h3 className="mt-1 text-sm font-bold">Histórico de estados</h3>
      <Timeline
        label="Histórico de estados"
        events={p.history.map((h) => ({
          at: h.at,
          text: h.note,
          rules: h.rule ? [h.rule] : undefined,
          badge: <StatusBadge kind="policy" status={h.status} size="sm" />,
        }))}
      />
      <div className="flex flex-wrap gap-2">
        <OfficialPdfButton
          policyId={p.id}
          label="PDF da apólice"
          size="sm"
          showRule
        />
        <Button asChild variant="tertiary" size="sm">
          <Link href={`/gestor/auditoria?entidade=APOLICE&id=${p.id}`}>
            Ver na auditoria
          </Link>
        </Button>
      </div>
    </Card>
  );
}
