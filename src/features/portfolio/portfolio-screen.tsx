"use client";
import Link from "next/link";
import { Download, TrendingDown } from "lucide-react";
import { PageHeader, Pagination, SearchField, StatusBadge, statusLabel } from "@/components/shared";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button-custom";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/input";
import { TBody, TD, TH, THead, TR, Table } from "@/components/ui/table";
import { usePolicies } from "@/lib/api";
import { downloadCsv } from "@/lib/csv";
import { formatDate, formatKz } from "@/lib/format";
import { oneOf, useListParams } from "@/lib/use-list-params";
import { cn } from "@/lib/utils";
import { currentSeason } from "@/lib/season";
import type { Municipio, PolicyStatus } from "@/types";
import { PolicyDetail } from "./policy-detail";
import { ACTIVE_REGIONS } from "@/lib/geo/coverage";

const STATUSES = ["ACTIVA", "PENDENTE_PAGAMENTO", "EM_ANALISE", "ENCERRADA", "CANCELADA"] as const satisfies readonly PolicyStatus[];
/** Municípios da cobertura activa (decisão 174): a lista sai da cobertura, não de uma constante do produto. */
const MUNICIPIOS: readonly Municipio[] = [...new Set(ACTIVE_REGIONS.map((r) => r.municipio))];

/** G4 Carteira: filtros, lista de apólices e painel de detalhe. Filtros, página e selecção ficam no URL. */
export function PortfolioScreen() {
  const params = useListParams();
  const status = oneOf(params.get("status"), STATUSES);
  const municipio = oneOf(params.get("municipio"), MUNICIPIOS);
  const q = params.get("q") ?? "";
  const list = usePolicies({ status, municipio, q: q || undefined, page: params.page });

  const items = list.data?.items ?? [];
  const wanted = params.get("sel");
  const selected = items.find((p) => p.id === wanted)?.id ?? items[0]?.id;

  const exportPage = () =>
    downloadCsv(
      `carteira-${currentSeason().replace("/", "-")}-pagina-${params.page}.csv`,
      [
        ["Apólice", "Cliente", "Município", "Capital (Kz)", "Estado", "Emitida", "Versão"],
        ...items.map((p) => [p.id, p.clientName, p.municipio, p.capital, statusLabel("policy", p.status), formatDate(p.issuedAt), p.productVersion]),
      ],
    );

  return (
    <>
      <PageHeader
        title="Carteira"
        crumbs={[{ label: "Carteira" }, { label: `Campanha ${currentSeason()}` }]}
        actions={
          <Button asChild variant="secondary" size="sm">
            <Link href="/gestor/carteira/stress">
              <TrendingDown aria-hidden /> Carteira em stress
            </Link>
          </Button>
        }
      />

      <Card className="flex flex-wrap items-end gap-3 p-3.5">
        <Field id="q" label="Procurar" className="flex-[2_1_260px]">
          <SearchField value={q} placeholder="N.º da apólice, nome ou telefone" onSearch={(v) => params.set({ q: v })} />
        </Field>
        <Field id="status" label="Estado" className="flex-[1_1_160px]">
          <Select value={status ?? ""} onChange={(e) => params.set({ status: e.target.value })}>
            <option value="">Todos</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {statusLabel("policy", s)}
              </option>
            ))}
          </Select>
        </Field>
        <Field id="municipio" label="Município" className="flex-[1_1_160px]">
          <Select value={municipio ?? ""} onChange={(e) => params.set({ municipio: e.target.value })}>
            <option value="">Todos</option>
            {MUNICIPIOS.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </Select>
        </Field>
        {/* Exporta as linhas desta página; a exportação completa precisa de rota na API. */}
        <Button variant="secondary" onClick={exportPage} disabled={items.length === 0}>
          <Download aria-hidden /> Exportar página (CSV)
        </Button>
      </Card>

      <div className="flex flex-wrap items-start gap-4">
        <Card className="min-w-0 flex-[3_1_600px] overflow-hidden" aria-label="Apólices">
          {list.isError ? (
            <Alert tone="err" className="m-4">
              Não foi possível carregar a carteira.{" "}
              <button type="button" className="cursor-pointer font-semibold underline" onClick={() => list.refetch()}>
                Tentar de novo
              </button>
            </Alert>
          ) : (
            <>
              <Table className="tabular [&_td]:px-3 [&_th]:px-3" aria-busy={list.isPending}>
                <THead>
                  <TR>
                    <TH>Apólice</TH>
                    <TH>Cliente</TH>
                    <TH>Município</TH>
                    <TH className="text-right">Capital</TH>
                    <TH>Estado</TH>
                    <TH>Emitida</TH>
                    <TH>Versão</TH>
                  </TR>
                </THead>
                <TBody>
                  {list.isPending ? (
                    <TR>
                      <TD colSpan={7} className="py-6 text-text-2">
                        A carregar…
                      </TD>
                    </TR>
                  ) : items.length === 0 ? (
                    <TR>
                      <TD colSpan={7} className="py-6 text-text-2">
                        Nenhuma apólice corresponde aos filtros.
                      </TD>
                    </TR>
                  ) : (
                    items.map((p) => (
                      <TR key={p.id} className={cn(p.id === selected && "[&>td]:bg-primary-tint/40")}>
                        <TD className="whitespace-nowrap">
                          <Link href={params.href({ sel: p.id })} replace scroll={false} aria-current={p.id === selected ? "true" : undefined}>
                            {p.id}
                          </Link>
                        </TD>
                        <TD>{p.clientName}</TD>
                        <TD>{p.municipio}</TD>
                        <TD className="text-right whitespace-nowrap">{formatKz(p.capital)}</TD>
                        <TD className="whitespace-nowrap">
                          <StatusBadge kind="policy" status={p.status} />
                        </TD>
                        <TD className="whitespace-nowrap">{formatDate(p.issuedAt)}</TD>
                        <TD>{p.productVersion}</TD>
                      </TR>
                    ))
                  )}
                </TBody>
              </Table>
              {list.data ? (
                <Pagination page={list.data.page} pageSize={list.data.pageSize} total={list.data.total} onPage={(n) => params.set({ page: n })} />
              ) : null}
            </>
          )}
        </Card>
        <div className="min-w-0 flex-[1_1_300px]">
          <PolicyDetail id={selected} variant="panel" />
        </div>
      </div>
      <p className="text-caption text-text-2">Nomes e números fictícios de demonstração.</p>
    </>
  );
}
