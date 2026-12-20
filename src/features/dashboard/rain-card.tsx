import { RainChart } from "@/components/domain/rain-chart";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { Dashboard } from "@/types";

/** Cartão "Chuva acumulada · estações da carteira" do G2. */
export function RainCard({ d }: { d: Dashboard }) {
  return (
    <section aria-labelledby="rain-title" className="flex min-w-0">
      <Card className="flex min-w-0 flex-1 flex-col gap-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="rain-title" className="text-section font-semibold">
              Chuva acumulada · estações da carteira
            </h2>
            <p className="text-small text-text-2">
              Época {d.season} · fonte de decisão e confirmação
            </p>
          </div>
          <div className="flex gap-1.5">
            <Badge tone="neu">INAMET + CHIRPS</Badge>
            <Badge tone="gray">ERA5-Land</Badge>
          </div>
        </div>
        {d.rainSeries.length ? (
          <RainChart
            data={d.rainSeries}
            triggerMm={d.triggerMm}
            exitMm={d.exitMm}
            height={260}
          />
        ) : (
          <p className="flex h-[260px] items-center justify-center rounded-control bg-bg px-6 text-center text-small text-text-2">
            Ainda não há leituras de chuva nesta época. Aparecem aqui quando a
            janela começar.
          </p>
        )}
      </Card>
    </section>
  );
}
