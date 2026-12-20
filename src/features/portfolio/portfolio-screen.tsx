"use client";
import Link from "next/link";
import { Download, TrendingDown } from "lucide-react";
import { PageHeader, Pagination, SearchField, StatusBadge, statusLabel } from "@/components/shared";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button-custom";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { TBody, TD, TH, THead, TR, Table } from "@/components/ui/table";
import { Tabs } from "@/features/exceptions/tabs";
import { usePolicies, usePortfolioSummary } from "@/lib/api";
import { downloadCsv } from "@/lib/csv";
import { formatDate, formatInt, formatKz } from "@/lib/format";
import { oneOf, useListParams } from "@/lib/use-list-params";
import { currentSeason } from "@/lib/season";
import type { PolicyStatus } from "@/types";
import { PolicyDetail } from "./policy-detail";

const STATUSES = ["ACTIVA", "PENDENTE_PAGAMENTO", "EM_ANALISE", "ENCERRADA", "CANCELADA"] as const satisfies readonly PolicyStatus[];
type StatusTab = PolicyStatus | "TODAS";

/**
 * G4 Carteira (decisão 200). Em cima, separadores por estado com as contagens da API; filtros por produto e
 * província e pesquisa (n.º, nome ou telefone) feitos pela API. A tabela tem só o essencial; o detalhe abre numa
 * gaveta ao clicar na apólice. Filtros, página e selecção ficam no URL.
 */
export function PortfolioScreen() {
  const params = useListParams();
  const status = oneOf(params.get("status"), STATUSES);
  const product = params.get("produto");
  const province = params.get("provincia");
  const q = params.get("q") ?? "";
  const list = usePolicies({ status, product, province, q: q || undefined, page: params.page });
  const summary = usePortfolioSummary({ product, province, q: q || undefined });
  const s = summary.data;

  const items = list.data?.items ?? [];
  const selected = params.get("sel");

  const tabs: { value: StatusTab; label: React.ReactNode }[] = [
    { value: "TODAS", label: s ? `Todas · ${formatInt(s.total)}` : "Todas" },
    ...STATUSES.filter((st) => !s || (s.byStatus[st] ?? 0) > 0 || st === status).map((st) => ({
      value: st as StatusTab,
      label: s ? `${statusLabel("policy", st)} · ${formatInt(s.byStatus[st] ?? 0)}` : statusLabel("policy", st),
    })),
  ];

  const exportPage = () =>
    downloadCsv(
      `carteira-${currentSeason().replace("/", "-")}-pagina-${params.page}.csv`,
      [
        ["Apólice", "Cliente", "Produto", "Província", "Município", "Capital (Kz)", "Estado", "Emitida", "Versão"],
        ...items.map((p) => [
          p.id,
          p.clientName,
          p.productName ?? "",
          p.province ?? "",
          p.municipio,
          p.capital,
          statusLabel("policy", p.status),
          formatDate(p.issuedAt),
          p.productVersion,
        ]),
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

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs<StatusTab>
          label="Estado da apólice"
          value={status ?? "TODAS"}
          onChange={(v) => params.set({ status: v === "TODAS" ? undefined : v })}
          items={tabs}
          controls="carteira-lista"
        />
        {s ? (
          <p className="tabular text-sm text-text-2">
            Capital seguro <strong className="text-text">{formatKz(s.totalCapital)}</strong>
          </p>
        ) : null}
      </div>

      <Card className="flex flex-wrap items-end gap-3 p-3.5">
        <Field id="q" label="Procurar" className="flex-[2_1_260px]">
          <SearchField value={q} placeholder="N.º da apólice, nome ou telefone" onSearch={(v) => params.set({ q: v })} />
        </Field>
        <Field id="produto" label="Produto" className="flex-[1_1_180px]">
          <Select value={product ?? ""} onChange={(e) => params.set({ produto: e.target.value })}>
            <option value="">Todos</option>
            {(s?.byProduct ?? []).map((p) => (
              <option key={p.code} value={p.code}>
                {p.name} · {formatInt(p.count)}
              </option>
            ))}
            {product && !s?.byProduct.some((p) => p.code === product) ? <option value={product}>{product}</option> : null}
          </Select>
        </Field>
        <Field id="provincia" label="Província" className="flex-[1_1_160px]">
          <Select value={province ?? ""} onChange={(e) => params.set({ provincia: e.target.value })}>
            <option value="">Todas</option>
            {(s?.byProvince ?? []).map((p) => (
              <option key={p.province} value={p.province}>
                {p.province} · {formatInt(p.count)}
              </option>
            ))}
            {province && !s?.byProvince.some((p) => p.province === province) ? <option value={province}>{province}</option> : null}
          </Select>
        </Field>
        {/* Exporta as linhas desta página; a exportação completa precisa de rota na API. */}
        <Button variant="secondary" onClick={exportPage} disabled={items.length === 0}>
          <Download aria-hidden /> Exportar página (CSV)
        </Button>
      </Card>

      <Card id="carteira-lista" className="min-w-0 overflow-hidden" aria-label="Apólices">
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
                  <TH>Produto</TH>
                  <TH>Estado</TH>
                  <TH className="text-right">Capital</TH>
                </TR>
              </THead>
              <TBody>
                {list.isPending ? (
                  <TR>
                    <TD colSpan={5} className="py-6 text-text-2">
                      A carregar…
                    </TD>
                  </TR>
                ) : items.length === 0 ? (
                  <TR>
                    <TD colSpan={5} className="py-6 text-text-2">
                      Nenhuma apólice corresponde aos filtros.
                    </TD>
                  </TR>
                ) : (
                  items.map((p) => (
                    <TR key={p.id}>
                      <TD className="whitespace-nowrap">
                        <Link href={params.href({ sel: p.id })} replace scroll={false} aria-haspopup="dialog">
                          {p.id}
                        </Link>
                      </TD>
                      <TD>{p.clientName}</TD>
                      <TD>
                        {p.productName ?? "n/d"}
                        <span className="block text-caption text-text-2">{[p.municipio, p.province].filter(Boolean).join(", ")}</span>
                      </TD>
                      <TD className="whitespace-nowrap">
                        <StatusBadge kind="policy" status={p.status} />
                      </TD>
                      <TD className="text-right whitespace-nowrap">{formatKz(p.capital)}</TD>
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
      <p className="text-caption text-text-2">Nomes e números fictícios de demonstração.</p>

      <Sheet open={!!selected} onOpenChange={(open) => !open && params.set({ sel: undefined })}>
        <SheetContent className="max-w-lg">
          <SheetHeader>
            <SheetTitle>Apólice {selected}</SheetTitle>
            <SheetDescription>Estado, lavra, prémio e histórico.</SheetDescription>
          </SheetHeader>
          {selected ? <PolicyDetail id={selected} variant="panel" /> : null}
        </SheetContent>
      </Sheet>
    </>
  );
}
