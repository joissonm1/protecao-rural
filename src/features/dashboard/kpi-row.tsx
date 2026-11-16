import { Droplet, Shield, Wallet } from "lucide-react";
import { StatCard } from "@/components/shared";
import { formatInt, formatKzMillions, formatMillions } from "@/lib/format";
import type { Dashboard } from "@/types";

/** Linha de 4 indicadores do G2. */
export function KpiRow({ d }: { d: Dashboard }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-6">
      <StatCard
        soft
        label="Apólices activas"
        icon={<Shield aria-hidden />}
        value={formatInt(d.activePolicies.total)}
        detail={`Ombadja ${formatInt(d.activePolicies.byMunicipio.Ombadja)} · Cuanhama ${formatInt(d.activePolicies.byMunicipio.Cuanhama)}`}
      />
      <StatCard
        soft
        label="Capital exposto"
        icon={<Shield aria-hidden />}
        value={formatMillions(d.exposedCapital)}
        unit="M Kz"
        detail={`Máx. por evento ${formatKzMillions(d.maxPerEvent)}`}
      />
      <StatCard
        soft
        label="Prémios"
        icon={<Wallet aria-hidden />}
        value={formatMillions(d.premiums.total)}
        unit="M Kz"
        detail={`Agricultores ${formatMillions(d.premiums.farmers)} · Patrocinador ${formatMillions(d.premiums.sponsorReceivable)} a receber`}
      />
      <StatCard
        soft
        label="Indemnizações"
        icon={<Droplet aria-hidden />}
        iconClassName="text-warning"
        value={formatMillions(d.payouts.total)}
        unit="M Kz"
        detail={`${formatInt(d.payouts.approved)} aprovadas · rácio ${d.payouts.lossRatioPct}%`}
      />
    </div>
  );
}
