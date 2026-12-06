"use client";
import { Banknote, Percent, Shield, Wallet } from "lucide-react";
import { PageHeader, StatCard } from "@/components/shared";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { TBody, TD, TH, THead, TR, Table } from "@/components/ui/table";
import { usePortfolioStress } from "@/lib/api";
import { formatKz, formatKzMillions, formatMillions, formatMm, formatNumber } from "@/lib/format";
import { currentSeason } from "@/lib/season";
import type { PortfolioStress, StressScenario } from "@/types";

/** Semáforo do cenário: dentro do prémio, acima do prémio mas dentro da retenção, ou precisa de resseguro. */
function Light({ s, retentionPct }: { s: StressScenario; retentionPct: number }) {
  if (s.lossRatioWithSubsidyPct <= 100) return <Badge tone="ok">Dentro do prémio</Badge>;
  if (s.lossRatioWithSubsidyPct <= retentionPct) return <Badge tone="warn">Acima do prémio, dentro da retenção</Badge>;
  return <Badge tone="err">Precisa de resseguro</Badge>;
}

/** Frase simples de cada cenário (camada 1). */
function sentence(s: StressScenario): string {
  const times = formatNumber(s.lossRatioWithSubsidyPct / 100);
  const head =
    s.id === "PIOR_ANO"
      ? `No pior ano do histórico (${s.season}, ${formatMm(s.rainMm)}), a carteira pagaria ${formatKzMillions(s.payout)}, ${times} vezes o prémio.`
      : `Num ano médio (${s.label.toLowerCase()}), a carteira paga ${formatKzMillions(s.payout)}, ${times} vezes o prémio.`;
  const tail =
    s.reinsuranceNeeded > 0
      ? ` Cerca de ${formatKzMillions(s.reinsuranceNeeded)} teriam de passar a resseguro.`
      : " Fica tudo dentro da retenção da NOSSA.";
  return head + tail;
}

function ScenarioRow({ s, p }: { s: StressScenario; p: PortfolioStress }) {
  return (
    <TR>
      <TD>
        <strong>{s.label}</strong>
        <br />
        <span className="text-small text-text-2">{s.season}</span>
      </TD>
      <TD>{s.rainMm > 0 ? formatMm(s.rainMm) : "n/d"}</TD>
      <TD>{formatKz(s.payout)}</TD>
      <TD>{formatNumber(s.lossRatioWithSubsidyPct)}%</TD>
      <TD>{formatNumber(s.lossRatioWithoutSubsidyPct)}%</TD>
      <TD>{s.reinsuranceNeeded > 0 ? formatKz(s.reinsuranceNeeded) : "n/d"}</TD>
      <TD>
        <Light s={s} retentionPct={p.retentionPct} />
      </TD>
    </TR>
  );
}

/**
 * G10 Carteira em stress (desejável, demo 9): pior ano histórico, sinistralidade com e sem subsídio e resseguro.
 * Mostra à seguradora que a solução também lhe serve. VALORES ILUSTRATIVOS.
 */
export function StressScreen() {
  const q = usePortfolioStress();
  const crumbs = [{ label: "Carteira", href: "/gestor/carteira" }, { label: "Em stress" }];

  return (
    <>
      <PageHeader title="Carteira em stress" crumbs={crumbs} />
      {q.isPending ? (
        <Card className="p-6 text-sm text-text-2" aria-busy>
          A carregar a carteira em stress…
        </Card>
      ) : q.isError ? (
        <Alert tone="err">
          Não foi possível carregar a carteira em stress.{" "}
          <button type="button" className="cursor-pointer font-semibold underline" onClick={() => q.refetch()}>
            Tentar de novo
          </button>
        </Alert>
      ) : (
        <>
          <Alert tone="warn">
            <strong>Valores ilustrativos.</strong> {q.data.note}
          </Alert>

          <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4">
            <StatCard label="Capital exposto" value={formatMillions(q.data.exposedCapital)} unit="M Kz" icon={<Banknote />} detail={`Campanha ${currentSeason()}`} />
            <StatCard
              label="Prémio total"
              value={formatMillions(q.data.premiums.total)}
              unit="M Kz"
              icon={<Wallet />}
              detail={`Agricultores ${formatKzMillions(q.data.premiums.farmers)} · patrocinador ${formatKzMillions(q.data.premiums.sponsor)}`}
            />
            <StatCard
              label="Retenção da NOSSA"
              value={formatNumber(q.data.retentionPct, 0)}
              unit="% do prémio"
              icon={<Shield />}
              detail={`Fica com pagamentos até ${formatKzMillions(Math.floor((q.data.premiums.total * q.data.retentionPct) / 100))}`}
            />
          </div>

          <Card className="flex flex-col gap-3 p-[22px]" aria-label="Em palavras simples">
            <h2 className="text-section font-bold">Em palavras simples</h2>
            {q.data.scenarios.map((s) => (
              <p key={s.id} className="text-sm leading-normal">
                {sentence(s)}
              </p>
            ))}
          </Card>

          <Card className="overflow-hidden" aria-label="Cenários">
            <h2 className="flex items-center gap-2 px-5 pt-[18px] pb-2 text-section font-bold">
              <Percent className="size-5 text-primary" aria-hidden /> Cenários
            </h2>
            <Table className="tabular">
              <THead>
                <TR>
                  <TH>Cenário</TH>
                  <TH>Chuva</TH>
                  <TH>Pagamentos</TH>
                  <TH>Sinistralidade com subsídio</TH>
                  <TH>Sinistralidade sem subsídio</TH>
                  <TH>Resseguro</TH>
                  <TH>Situação</TH>
                </TR>
              </THead>
              <TBody>
                {q.data.scenarios.map((s) => (
                  <ScenarioRow key={s.id} s={s} p={q.data} />
                ))}
              </TBody>
            </Table>
          </Card>
          <p className="text-caption text-text-2">
            Sinistralidade = pagamentos ÷ prémio. Sem subsídio, só o prémio dos agricultores entra na conta. Dados fictícios de demonstração.
          </p>
        </>
      )}
    </>
  );
}
