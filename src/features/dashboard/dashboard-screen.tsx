"use client";
import Link from "next/link";
import { Play } from "lucide-react";
import { PageHeader, TopBar } from "@/components/shared";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useDashboard } from "@/lib/api";
import { DEMO_MODE } from "@/lib/demo-mode";
import { SEASON_LABEL } from "@/mocks/constants";
import { AttentionCard } from "./attention-card";
import { KpiRow } from "./kpi-row";
import { PaymentsCard } from "./payments-card";
import { RainCard } from "./rain-card";
import { RecentClaimsCard } from "./recent-claims-card";


/** G2 Painel da carteira. */
export function DashboardScreen() {
  const { data: d, isPending, isError, refetch } = useDashboard();

  return (
    <>
      <TopBar />
      <PageHeader
        title="Painel da carteira"
        crumbs={[{ label: SEASON_LABEL }]}
        actions={
          <>
            {d ? (
              <Badge tone="neu" className="h-8">
                Produto {d.productVersion}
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
          <button type="button" className="cursor-pointer font-semibold underline" onClick={() => refetch()}>
            Tentar de novo
          </button>
        </Alert>
      ) : (
        <>
          <KpiRow d={d} />
          <div className="flex flex-wrap gap-4">
            <RainCard d={d} />
            <AttentionCard alerts={d.attention} />
          </div>
          <div className="flex flex-wrap gap-4">
            <PaymentsCard rows={d.paymentsByStatus} />
            <RecentClaimsCard claims={d.recentClaims} />
          </div>
          <p className="text-caption text-text-2">
            Dados fictícios de demonstração. Não representam estatísticas da NOSSA Seguros.
          </p>
        </>
      )}
    </>
  );
}
