import Link from "next/link";
import { ClaimsTable } from "@/components/shared";
import { Card } from "@/components/ui/card";
import type { ClaimSummary } from "@/types";

/** "Eventos recentes" do G2: cada sinistro abre o G5; "Ver todos" abre a lista. */
export function RecentClaimsCard({ claims }: { claims: ClaimSummary[] }) {
  return (
    <section aria-labelledby="events-title" className="flex min-w-0">
      <Card soft className="flex min-w-0 flex-1 flex-col pb-3">
        <div className="flex items-center justify-between px-6 pt-6 pb-3">
          <h2 id="events-title" className="text-section font-semibold">
            Eventos recentes
          </h2>
          <Link href="/gestor/sinistros" className="text-sm font-semibold">
            Ver todos
          </Link>
        </div>
        <ClaimsTable soft claims={claims} />
      </Card>
    </section>
  );
}
