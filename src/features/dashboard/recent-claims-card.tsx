import Link from "next/link";
import { RuleTag, StatusBadge } from "@/components/shared";
import { Card } from "@/components/ui/card";
import { TBody, TD, TH, THead, TR, Table } from "@/components/ui/table";
import { formatKz } from "@/lib/format";
import type { ClaimSummary } from "@/types";

/** "Eventos recentes" do G2: cada sinistro abre o G5; "Ver todos" abre a lista. */
export function RecentClaimsCard({ claims }: { claims: ClaimSummary[] }) {
  return (
    <section aria-labelledby="events-title" className="flex min-w-0 flex-[2_1_560px]">
      <Card className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <h2 id="events-title" className="text-section font-bold">
            Eventos recentes
          </h2>
          <Link href="/gestor/sinistros" className="text-sm font-semibold">
            Ver todos
          </Link>
        </div>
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
            {claims.map((c, i) => (
              <TR key={`${c.id}-${c.status}-${i}`}>
                <TD>
                  <Link href={`/gestor/sinistros/${c.id}`}>{c.id}</Link>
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
      </Card>
    </section>
  );
}
