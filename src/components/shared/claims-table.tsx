import type * as React from "react";
import Link from "next/link";
import { RuleTag } from "@/components/shared/rule-tag";
import { StatusBadge } from "@/components/shared/status-badge";
import { TBody, TD, TH, THead, TR, Table } from "@/components/ui/table";
import { formatKz } from "@/lib/format";
import type { ClaimSummary } from "@/types";

/** Tabela de sinistros do G2 ("Eventos recentes") e da lista de sinistros. Cada id abre `${hrefBase}/${id}`. */
export function ClaimsTable({
  claims,
  hrefBase = "/gestor/sinistros",
  empty,
}: {
  claims: ClaimSummary[];
  hrefBase?: string;
  empty?: React.ReactNode;
}) {
  return (
    <Table>
      <THead>
        <TR>
          <TH>Sinistro</TH>
          <TH>Apólice</TH>
          <TH>Chuva</TH>
          <TH>Regra</TH>
          <TH className="text-right">Valor</TH>
          <TH>Estado</TH>
        </TR>
      </THead>
      <TBody>
        {claims.length === 0 && empty ? (
          <TR>
            <TD colSpan={6} className="py-6 text-text-2">
              {empty}
            </TD>
          </TR>
        ) : null}
        {claims.map((c, i) => (
          <TR key={`${c.id}-${c.status}-${i}`}>
            <TD>
              <Link href={`${hrefBase}/${c.id}`}>{c.id}</Link>
            </TD>
            <TD>{c.policyId}</TD>
            <TD>{c.rainLabel}</TD>
            <TD>
              <RuleTag rule={c.rule} />
            </TD>
            <TD className="text-right whitespace-nowrap">{c.amount != null ? formatKz(c.amount) : "—"}</TD>
            <TD className="whitespace-nowrap">
              <StatusBadge kind="claim" status={c.status} />
            </TD>
          </TR>
        ))}
      </TBody>
    </Table>
  );
}
