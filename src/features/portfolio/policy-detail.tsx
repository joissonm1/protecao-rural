"use client";
import type * as React from "react";
import Link from "next/link";
import { FileText } from "lucide-react";
import { RuleTag, StatusBadge } from "@/components/shared";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { usePolicy } from "@/lib/api";
import { formatDateTime, formatInt, formatKz, formatNumber } from "@/lib/format";
import type { Policy } from "@/types";

/**
 * Detalhe da apólice (G4). Um único componente: no painel lateral da lista (`panel`)
 * e na página `/gestor/carteira/[id]` (`page`). Só muda o atalho para abrir a página.
 */
export function PolicyDetail({ id, variant }: { id: string | undefined; variant: "panel" | "page" }) {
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
      <Card className="p-5 text-sm text-text-2" aria-busy aria-label="Detalhe da apólice">
        A carregar a apólice…
      </Card>
    );
  }
  if (isError) {
    return (
      <Alert tone="err">
        {error.message || "Não foi possível carregar a apólice."}{" "}
        <button type="button" className="cursor-pointer font-semibold underline" onClick={() => refetch()}>
          Tentar de novo
        </button>
      </Alert>
    );
  }
  return <PolicyDetailCard p={p} variant={variant} />;
}

function PolicyDetailCard({ p, variant }: { p: Policy; variant: "panel" | "page" }) {
  const { premium: pr } = p;
  const rows: [string, React.ReactNode][] = [
    ["Cliente", `${p.clientName} · ${p.clientPhone}`],
    ["Lavra", `${p.municipio} · ${formatNumber(p.farm.areaHa)} ha · ${formatNumber(p.farm.lat, 2)} / ${formatNumber(p.farm.lon, 2)}`],
    ["Píxel", <span key="px" className="font-mono text-caption">CHIRPS 0.05° · {p.pixel}</span>],
    ["Capital", formatKz(p.capital)],
    [
      "Prémio",
      `${formatKz(pr.total)} · agricultor ${formatInt(pr.farmer)} ${pr.farmerPaid ? "pago" : "a pagar"} · patrocinador ${formatInt(pr.sponsor)} ${pr.sponsorPaid ? "recebido" : "a receber"}`,
    ],
    ["Produto", `${p.productVersion} (congelada)`],
  ];

  return (
    <Card className="flex flex-col gap-3.5 p-5" aria-label="Detalhe da apólice">
      <div className="flex items-center justify-between">
        <span className="label-caps">Detalhe</span>
        <StatusBadge kind="policy" status={p.status} />
      </div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-display tabular text-[20px] font-extrabold text-primary">{p.id}</p>
        {variant === "panel" ? (
          <Link href={`/gestor/carteira/${p.id}`} className="text-small font-semibold">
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
      <h3 className="mt-1 text-sm font-bold">Histórico de estados</h3>
      <ol className="tabular m-0 flex list-none flex-col gap-2 p-0 text-small">
        {p.history.map((h) => (
          <li key={`${h.status}-${h.at}`} className="flex items-start gap-2.5">
            <StatusBadge kind="policy" status={h.status} size="sm" className="shrink-0" />
            <span className="text-text-2">
              {formatDateTime(h.at)} · {h.note}
              {h.rule ? (
                <>
                  {" · "}
                  <RuleTag rule={h.rule} />
                </>
              ) : null}
            </span>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-2">
        {/* O PDF depende de uma rota que ainda não existe na API (doc 10). */}
        <Button variant="secondary" size="sm" disabled title="Disponível quando a API gerar o PDF">
          <FileText aria-hidden /> PDF da apólice
        </Button>
        <Button asChild variant="tertiary" size="sm">
          <Link href={`/gestor/auditoria?entidade=APOLICE&id=${p.id}`}>Ver na auditoria</Link>
        </Button>
      </div>
    </Card>
  );
}
