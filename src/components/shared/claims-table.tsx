import type * as React from "react";
import Link from "next/link";
import { Droplet } from "lucide-react";
import { RuleTag } from "@/components/shared/rule-tag";
import { StatusBadge } from "@/components/shared/status-badge";
import { TBody, TD, TH, THead, TR, Table } from "@/components/ui/table";
import { formatKz } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ClaimSummary } from "@/types";

/**
 * Tabela de sinistros do G2 ("Eventos recentes") e da lista de sinistros. Cada id abre `${hrefBase}/${id}`.
 * Com `selectHref`, o id selecciona a linha (painel lateral do G5) em vez de abrir a página.
 */
export function ClaimsTable({
  claims,
  hrefBase = "/gestor/sinistros",
  empty,
  selectedId,
  selectHref,
  soft = true,
}: {
  claims: ClaimSummary[];
  hrefBase?: string;
  empty?: React.ReactNode;
  selectedId?: string;
  selectHref?: (id: string) => string;
  /** Decisão 59: linhas espaçadas, sem divisórias, ícone por linha (`false` = tabela compacta). */
  soft?: boolean;
}) {
  const th = soft ? "border-b-0 bg-transparent px-3 font-medium tracking-normal normal-case" : undefined;
  const td = soft ? "border-b-0 px-3 py-4 whitespace-nowrap" : undefined;
  return (
    <Table className={soft ? "[&_tr:hover>td:first-child]:rounded-l-2xl [&_tr:hover>td:last-child]:rounded-r-2xl" : undefined}>
      <THead>
        <TR>
          <TH className={th}>Sinistro</TH>
          <TH className={th}>Apólice</TH>
          <TH className={th}>Chuva</TH>
          <TH className={th}>Regra</TH>
          <TH className={cn("text-right", th)}>Valor</TH>
          <TH className={th}>Estado</TH>
        </TR>
      </THead>
      <TBody>
        {claims.length === 0 && empty ? (
          <TR>
            <TD colSpan={6} className={cn("py-6 text-text-2", td)}>
              {empty}
            </TD>
          </TR>
        ) : null}
        {claims.map((c, i) => (
          <TR key={`${c.id}-${c.status}-${i}`} className={cn(selectHref && c.id === selectedId && "[&>td]:bg-primary-tint/40")}>
            <TD className={td}>
              <span className={soft ? "flex items-center gap-2.5" : undefined}>
              {soft ? (
                <span className="flex size-9 shrink-0 items-center justify-center rounded-tile bg-surface-muted text-text-nav">
                  <Droplet className="size-[18px]" strokeWidth={1.75} aria-hidden />
                </span>
              ) : null}
              {selectHref ? (
                <Link href={selectHref(c.id)} replace scroll={false} aria-current={c.id === selectedId ? "true" : undefined}>
                  {c.id}
                </Link>
              ) : (
                <Link href={`${hrefBase}/${c.id}`}>{c.id}</Link>
              )}
              </span>
            </TD>
            <TD className={td}>{c.policyId}</TD>
            <TD className={cn(td, soft && "whitespace-normal")}>{c.rainLabel}</TD>
            <TD className={td}>
              <RuleTag rule={c.rule} />
            </TD>
            <TD className={cn("text-right whitespace-nowrap", td)}>{c.amount != null ? formatKz(c.amount) : "n/d"}</TD>
            <TD className={cn("whitespace-nowrap", td)}>
              <StatusBadge kind="claim" status={c.status} />
            </TD>
          </TR>
        ))}
      </TBody>
    </Table>
  );
}
