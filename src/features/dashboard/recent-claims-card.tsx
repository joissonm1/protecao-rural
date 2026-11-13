import Link from "next/link";
import { ClaimsTable } from "@/components/shared";
import { Card } from "@/components/ui/card";
import type { ClaimSummary } from "@/types";

/** "Eventos recentes" do G2: cada sinistro abre o G5; "Ver todos" abre a lista. */
export function RecentClaimsCard({ claims }: { claims: ClaimSummary[] }) {
  return (
    <section aria-labelledby="events-title" className="flex min-w-0 flex-[2_1_560px]">
      <Card className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <h2 id="events-title" className="text-section font-bold">
            Eventos recentes
          </h2>
          <Link href="/gestor/sinistros" className="text-sm font-semibold">
            Ver todos
          </Link>
        </div>
        <ClaimsTable claims={claims} />
      </Card>
    </section>
  );
}
