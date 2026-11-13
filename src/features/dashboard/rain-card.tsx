import { RainChart } from "@/components/domain/rain-chart";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { Dashboard } from "@/types";

/** Cartão "Chuva acumulada · píxeis da carteira" do G2. */
export function RainCard({ d }: { d: Dashboard }) {
  return (
    <section aria-labelledby="rain-title" className="flex min-w-0 flex-[2_1_560px]">
      <Card className="flex min-w-0 flex-1 flex-col gap-3.5 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="rain-title" className="text-section font-bold">
              Chuva acumulada · píxeis da carteira
            </h2>
            <p className="text-small text-text-2">Época {d.season} repetida · média CHIRPS dos 9 píxeis activos</p>
          </div>
          <div className="flex gap-1.5">
            <Badge tone="neu">CHIRPS v3</Badge>
            <Badge tone="gray">ERA5-Land</Badge>
          </div>
        </div>
        <RainChart data={d.rainSeries} triggerMm={d.triggerMm} exitMm={d.exitMm} />
      </Card>
    </section>
  );
}
