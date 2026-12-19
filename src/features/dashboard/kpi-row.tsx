import { Droplet, Shield, Wallet } from "lucide-react";
import { StatCard } from "@/components/shared";
import { formatInt, formatKzMillions, formatMillions } from "@/lib/format";
import type { Dashboard } from "@/types";

/** Linha de 4 indicadores do G2. */
export function KpiRow({ d }: { d: Dashboard }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-6">
      <StatCard
        label="Apólices activas"
        icon={<Shield aria-hidden />}
        value={formatInt(d.activePolicies.total)}
        detail={(Object.entries(d.activePolicies.byMunicipio) as [string, number][]).filter(([m, n]) => n > 0 || m === "Ombadja" || m === "Cuanhama").map(([m, n]) => `${m} ${formatInt(n)}`).join(" · ")}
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
      />
      <StatCard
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
