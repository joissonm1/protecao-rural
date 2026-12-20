"use client";
import { OutlookModelCard } from "./outlook-model-card";
import { CircleCheck, CircleX, RefreshCw, TriangleAlert } from "lucide-react";
import { RainChart } from "@/components/domain/rain-chart";
import { HashText, PageHeader, RuleTag } from "@/components/shared";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button-custom";
import { Card } from "@/components/ui/card";
import { TBody, TD, TH, THead, TR, Table } from "@/components/ui/table";
import {
  useIngest,
  useObservations,
  useSourceComparison,
  useSources,
} from "@/lib/api";
import { formatDate, formatNumber } from "@/lib/format";
import { useDemoClockStore } from "@/stores/demo-clock";
import { HierarchyCard } from "./hierarchy-card";
import { AutomationCard } from "./automation-card";
import { SourceCard } from "./source-card";

/** G7 Fontes de dados: cartões por fonte, comparação ilustrativa principal vs confirmação e últimas observações. */
export function SourcesScreen() {
  const sources = useSources();
  const comparison = useSourceComparison();
  const observations = useObservations();
  const ingest = useIngest();
  const today = useDemoClockStore((s) => s.simulated).slice(0, 10);

  // Forçar recolha: pede, para cada fonte com acesso, tudo o que falta desde a última recolha até ao relógio simulado.
  const active = (sources.data ?? []).filter(
    (s) => s.status !== "A_PEDIR_ACESSO",
  );
  const forceIngest = async () => {
    for (const s of active)
      await ingest
        .mutateAsync({
          sourceId: s.id,
          from: (s.lastIngestAt ?? today).slice(0, 10),
          to: today,
        })
        .catch(() => {});
  };

  const points = comparison.data ?? [];
  const conflicts = points.filter((p) => p.conflict);
  const obs = observations.data ?? [];

  return (
    <>
      <PageHeader title="Fontes de dados" />

      <AutomationCard />

      <section className="flex flex-wrap gap-4" aria-label="Fontes">
        {sources.isError ? (
          <Alert tone="err" className="flex-1">
            Não foi possível carregar as fontes.{" "}
            <button
              type="button"
              className="cursor-pointer font-semibold underline"
              onClick={() => sources.refetch()}
            >
              Tentar de novo
            </button>
          </Alert>
        ) : sources.isPending ? (
          <p className="text-sm text-text-2">A carregar as fontes…</p>
        ) : (
          sources.data.map((s) => <SourceCard key={s.id} s={s} />)
        )}
      </section>

      <HierarchyCard />

      <OutlookModelCard />

      <Card
        className="flex flex-col gap-3.5 p-[22px]"
        aria-label="Comparação de fontes"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-section font-bold">
            Fonte que decide vs confirmação · por época
          </h2>
          <Badge tone="warn">
            <TriangleAlert aria-hidden /> Valores ilustrativos
          </Badge>
        </div>
        {comparison.isError ? (
          <Alert tone="err">Não foi possível carregar a comparação.</Alert>
        ) : (
          <RainChart
            height={200}
            data={points.map((p) => ({
              date: p.season,
              measured: p.principalMm,
              normal: p.confirmationMm,
            }))}
            tickFormatter={(d) => d}
            allTicks
            measuredLabel="Fonte que decide"
            normalLabel="ERA5-Land"
            markers={conflicts.map((p) => p.season)}
            markerLabel="Decisões diferentes (conflito)"
            ariaLabel={`Comparação por época, em mm, entre a fonte que decide (INAMET ou CHIRPS) e o ERA5-Land (valores ilustrativos); as duas acompanham-se, com conflito em ${conflicts.length} épocas.`}
          />
        )}
      </Card>

      <Card className="overflow-hidden" aria-label="Observações">
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-[18px] pb-2">
          <h2 className="text-section font-bold">
            Últimas observações gravadas
          </h2>
          <details className="text-sm">
            <summary className="cursor-pointer font-semibold text-primary">Recolha manual</summary>
            <div className="mt-2 flex flex-col items-start gap-1.5">
              <p className="max-w-[340px] text-caption text-text-2">
                Só para recuperar uma falha: a recolha corre sozinha todos os dias.
              </p>
              <Button variant="secondary" size="sm" onClick={forceIngest} disabled={ingest.isPending || active.length === 0}>
                <RefreshCw aria-hidden /> Recolher agora
              </Button>
            </div>
          </details>
        </div>
        {ingest.isSuccess ? (
          <Alert tone="ok" className="mx-5 mb-2">
            Recolha pedida para {active.map((s) => s.name).join(" e ")}. Os
            novos lotes aparecem nesta lista quando a API os gravar.
          </Alert>
        ) : null}
        {observations.isError ? (
          <Alert tone="err" className="m-4">
            Não foi possível carregar as observações.
          </Alert>
        ) : (
          <Table className="tabular">
            <THead>
              <TR>
                <TH>Data</TH>
                <TH>Fonte</TH>
                <TH>Estação / ponto</TH>
                <TH className="text-right">mm</TH>
                <TH>Versão</TH>
                <TH>Hash do lote</TH>
                <TH>Validação</TH>
              </TR>
            </THead>
            <TBody>
              {obs.length === 0 ? (
                <TR>
                  <TD colSpan={7} className="py-6 text-text-2">
                    {observations.isPending
                      ? "A carregar…"
                      : "Ainda não há observações gravadas."}
                  </TD>
                </TR>
              ) : null}
              {obs.map((o) => (
                <TR key={`${o.date}-${o.sourceId}-${o.pixel}`}>
                  <TD>{formatDate(o.date)}</TD>
                  <TD>{o.sourceName}</TD>
                  <TD className="font-mono">{o.pixel}</TD>
                  <TD className="text-right">
                    {formatNumber(o.mm).replace("-", "−")}
                  </TD>
                  <TD className="font-mono">{o.version}</TD>
                  <TD>
                    <HashText value={o.batchHash} />
                  </TD>
                  <TD>
                    {o.valid ? (
                      <Badge tone="ok">
                        <CircleCheck aria-hidden /> Válido
                      </Badge>
                    ) : (
                      <Badge tone="err">
                        <CircleX aria-hidden /> Inválido
                        {o.rule ? (
                          <>
                            {" "}
                            · <RuleTag rule={o.rule} className="text-inherit" />
                          </>
                        ) : null}
                      </Badge>
                    )}
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </Card>
    </>
  );
}
