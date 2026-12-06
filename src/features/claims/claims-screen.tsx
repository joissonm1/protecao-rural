"use client";
import { ClaimsTable, PageHeader, Pagination, SearchField, statusLabel } from "@/components/shared";
import { Alert } from "@/components/ui/alert";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/input";
import { useClaims } from "@/lib/api";
import { oneOf, useListParams } from "@/lib/use-list-params";
import { currentSeason } from "@/lib/season";
import type { ClaimStatus } from "@/types";
import { ClaimDetail } from "./claim-detail";
import { QuadrantsCard } from "./quadrants-card";

const STATUSES = [
  "APROVADO",
  "EM_ANALISE",
  "DADOS_INSUFICIENTES",
  "DUPLICADO_REJEITADO",
  "SEM_PAGAMENTO",
] as const satisfies readonly ClaimStatus[];

/**
 * G5 · lista de sinistros com painel lateral, no padrão da lista do G4 (filtros, página e selecção no URL).
 * `readOnly` (Operador, decisão 3): o painel abre o detalhe em `/operador/sinistros/[id]`.
 */
export function ClaimsScreen({ readOnly = false }: { readOnly?: boolean }) {
  const params = useListParams();
  const status = oneOf(params.get("status"), STATUSES);
  const q = params.get("q") ?? "";
  const list = useClaims({ status, q: q || undefined, page: params.page });
  const base = readOnly ? "/operador/sinistros" : "/gestor/sinistros";
  const items = list.data?.items ?? [];
  const wanted = params.get("sel");
  const selected = items.find((c) => c.id === wanted)?.id ?? items[0]?.id;
  const title = readOnly ? "Sinistros (leitura)" : "Sinistros";

  return (
    <>
      <PageHeader title={title} crumbs={[{ label: title }, { label: `Campanha ${currentSeason()}` }]} />

      {!readOnly ? <QuadrantsCard /> : null}

      <Card className="flex flex-wrap items-end gap-3 p-3.5">
        <Field id="q" label="Procurar" className="flex-[2_1_260px]">
          <SearchField value={q} placeholder="N.º do sinistro ou da apólice" onSearch={(v) => params.set({ q: v })} />
        </Field>
        <Field id="status" label="Estado" className="flex-[1_1_160px]">
          <Select value={status ?? ""} onChange={(e) => params.set({ status: e.target.value })}>
            <option value="">Todos</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {statusLabel("claim", s)}
              </option>
            ))}
          </Select>
        </Field>
      </Card>

      <div className="flex flex-wrap items-start gap-4">
        <Card className="min-w-0 flex-[3_1_600px] overflow-hidden" aria-label="Sinistros">
          {list.isError ? (
            <Alert tone="err" className="m-4">
              Não foi possível carregar os sinistros.{" "}
              <button type="button" className="cursor-pointer font-semibold underline" onClick={() => list.refetch()}>
                Tentar de novo
              </button>
            </Alert>
          ) : (
            <>
              <ClaimsTable
                claims={items}
                hrefBase={base}
                selectedId={selected}
                selectHref={(id) => params.href({ sel: id })}
                empty={list.isPending ? "A carregar…" : "Nenhum sinistro corresponde aos filtros."}
              />
              {list.data ? (
                <Pagination
                  page={list.data.page}
                  pageSize={list.data.pageSize}
                  total={list.data.total}
                  onPage={(n) => params.set({ page: n })}
                />
              ) : null}
            </>
          )}
        </Card>
        <div className="min-w-0 flex-[1_1_340px]">
          <ClaimDetail id={selected} variant="panel" readOnly={readOnly} />
        </div>
      </div>
      <p className="text-caption text-text-2">Nomes e números fictícios de demonstração.</p>
    </>
  );
}
