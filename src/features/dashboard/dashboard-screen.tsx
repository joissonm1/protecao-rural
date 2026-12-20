"use client";
import Link from "next/link";
import { Play } from "lucide-react";
import { PageHeader } from "@/components/shared";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button-custom";
import { Card } from "@/components/ui/card";
import { useDashboard, useDemoProduct } from "@/lib/api";
import { DEMO_MODE } from "@/lib/demo-mode";
import { currentSeason } from "@/lib/season";
import { AttentionCard } from "./attention-card";
import { HeadlineBand } from "./headline-band";
import { AutomationCard } from "@/features/sources/automation-card";
import { OutlookCard } from "./outlook-card";
import { KpiRow } from "./kpi-row";
import { PaymentsCard } from "./payments-card";
import { PrecipitationDashboard } from "./precipitation-dashboard";
import { RainCard } from "./rain-card";
import { RecentClaimsCard } from "./recent-claims-card";
import { Tabs } from "@/features/exceptions/tabs";
import { oneOf, useListParams } from "@/lib/use-list-params";

const VIEWS = [
  { value: "chuva", label: "Chuva e pagamentos" },
  { value: "sinistros", label: "Sinistros recentes" },
  { value: "previsao", label: "Previsão" },
  { value: "historico", label: "Histórico de precipitação" },
  { value: "fontes", label: "Fontes automáticas" },
] as const;
type View = (typeof VIEWS)[number]["value"];

/** G2 Painel da carteira. Decisão 200: em cima só o essencial (resumo, números e alertas); o resto em separadores. */
export function DashboardScreen() {
  const params = useListParams();
  const view: View = oneOf(params.get("vista"), VIEWS.map((v) => v.value)) ?? "chuva";
  const { data: d, isPending, isError, refetch } = useDashboard();
  const demoProduct = useDemoProduct().data;

  return (
    <>
      <PageHeader
        title="Painel da carteira"
        crumbs={[
          {
            label: `Campanha ${d?.season && d.season !== "n/d" ? d.season : currentSeason()}`,
          },
        ]}
        actions={
          <>
            {d ? (
              <Badge tone="neu" className="h-8">
                Produto {d.productVersion}
              </Badge>
            ) : null}
            {demoProduct ? (
              <Badge
                tone={demoProduct.active.pilot ? "gray" : "warn"}
                className="h-8"
              >
                {demoProduct.active.name}
              </Badge>
            ) : null}
            {DEMO_MODE ? (
              <Button asChild variant="secondary" size="sm">
                <Link href="/gestor/demo">
                  <Play aria-hidden /> Modo demonstração
                </Link>
              </Button>
            ) : null}
          </>
        }
      />

      {isPending ? (
        <Card className="p-6 text-sm text-text-2" aria-busy>
          A carregar o painel…
        </Card>
      ) : isError ? (
        <Alert tone="err">
          Não foi possível carregar o painel.{" "}
          <button
            type="button"
            className="cursor-pointer font-semibold underline"
            onClick={() => refetch()}
          >
            Tentar de novo
          </button>
        </Alert>
      ) : (
        <>
          {d.campaign?.mode === "REPLAY" ? (
            // Decisão 154: com a demonstração activa, o backend grava também as adesões da app nesta campanha.
            <Alert tone="warn">
              <strong>
                Demonstração activa
                {d.campaign.season ? ` (época ${d.campaign.season})` : ""}.
              </strong>{" "}
              O painel mostra os dados de demonstração, e as adesões feitas na
              app e no USSD também vão para a demonstração. Para voltar à
              campanha real, use «Repor» no{" "}
              <Link href="/gestor/demo" className="font-semibold underline">
                Modo demonstração
              </Link>
              .
            </Alert>
          ) : null}
          <HeadlineBand d={d} />
          <KpiRow d={d} />
          <AttentionCard alerts={d.attention} />

          {/* Decisão 200: o resto do painel fica em separadores; só o separador aberto carrega. */}
          <section className="flex flex-col gap-4" aria-label="Mais detalhes">
            <Tabs<View>
              label="Mais detalhes do painel"
              value={view}
              onChange={(v) => params.set({ vista: v === "chuva" ? undefined : v })}
              items={[...VIEWS]}
              controls="painel-detalhe"
            />
            <div id="painel-detalhe" role="tabpanel" className="flex flex-col gap-6">
              {view === "chuva" ? (
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
                  <RainCard d={d} />
                  <PaymentsCard rows={d.paymentsByStatus} />
                </div>
              ) : view === "sinistros" ? (
                <RecentClaimsCard claims={d.recentClaims} />
              ) : view === "previsao" ? (
                <OutlookCard />
              ) : view === "historico" ? (
                <PrecipitationDashboard />
              ) : (
                <AutomationCard compact />
              )}
            </div>
          </section>
          {d.campaign?.mode === "REPLAY" ? (
            <p className="text-caption text-text-2">
              Dados fictícios de demonstração. Não representam estatísticas da
              NOSSA Seguros.
            </p>
          ) : (
            <p className="text-caption text-text-2">
              Campanha real do protótipo: adesões feitas na app, na web e no
              USSD. Não são estatísticas da NOSSA Seguros.
            </p>
          )}
        </>
      )}
    </>
  );
}
