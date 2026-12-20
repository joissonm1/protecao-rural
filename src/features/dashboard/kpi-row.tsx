import { Droplet, Shield, Wallet } from "lucide-react";
import { StatCard } from "@/components/shared";
import { formatInt, formatKzMillions, formatMillions } from "@/lib/format";
import type { Dashboard } from "@/types";

/** Tons das partes por município: só verde e azul (decisão 161). */
const SHADES = [
  "bg-primary",
  "bg-primary-deep",
  "bg-accent",
  "bg-primary-deep/40",
];

/** Linha de 4 indicadores do G2, cada um com a sua barra de composição (decisão 170). */
export function KpiRow({ d }: { d: Dashboard }) {
  // Todos os municípios da cobertura (o gateway já os põe a zero), do maior para o menor.
  const muni = (
    Object.entries(d.activePolicies.byMunicipio) as [string, number][]
  ).sort((a, b) => b[1] - a[1]);
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-6">
      <StatCard
        label="Apólices activas"
        icon={<Shield aria-hidden />}
        value={formatInt(d.activePolicies.total)}
        detail={muni.map(([m, n]) => `${m} ${formatInt(n)}`).join(" · ")}
        bar={muni.map(([m, n], i) => ({
          value: n,
          label: m,
          className: SHADES[i % SHADES.length],
        }))}
      />
      <StatCard
        label="Capital exposto"
        icon={<Shield aria-hidden />}
        value={formatMillions(d.exposedCapital)}
        unit="M Kz"
        detail={`Máx. por evento ${formatKzMillions(d.maxPerEvent)}`}
      />
      <StatCard
        label="Prémios"
        icon={<Wallet aria-hidden />}
        value={formatMillions(d.premiums.total)}
        unit="M Kz"
        detail={`Agricultores ${formatMillions(d.premiums.farmers)} · Patrocinador ${formatMillions(d.premiums.sponsorReceivable)} a receber`}
        bar={[
          {
            value: d.premiums.farmers,
            label: "Agricultores",
            className: "bg-primary",
          },
          {
            value: d.premiums.sponsorReceivable,
            label: "Patrocinador",
            className: "bg-primary-deep",
          },
        ]}
      />
      <StatCard
        label="Indemnizações"
        icon={<Droplet aria-hidden />}
        value={formatMillions(d.payouts.total)}
        unit="M Kz"
        detail={`${formatInt(d.payouts.approved)} aprovadas · rácio ${d.payouts.lossRatioPct}%`}
        bar={[
          {
            value: d.payouts.approved,
            label: "Aprovadas",
            className: "bg-primary",
          },
          {
            value: Math.max(0, d.activePolicies.total - d.payouts.approved),
            label: "Sem pagamento",
            className: "bg-primary-deep/25",
          },
        ]}
      />
    </div>
  );
}
