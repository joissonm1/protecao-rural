import { Card } from "@/components/ui/card";
import { formatKz } from "@/lib/format";
import type { Backtest } from "@/types";

/**
 * "Impacto estimado do rascunho" (G3). Recalcula com T, capital e taxa que estão no formulário:
 * frequência = épocas do backtest com chuva abaixo de T; prémio = capital × taxa comercial.
 */
export function ImpactCard({
  backtest,
  triggerMm,
  capital,
  ratePct,
}: {
  backtest: Backtest;
  triggerMm: number;
  capital: number;
  ratePct: number;
}) {
  const total = backtest.seasonRainMm.length;
  const hits = backtest.seasonRainMm.filter((mm) => mm < triggerMm).length;
  const freq = triggerMm > 0 && total > 0 ? `${hits} / ${total} anos (${Math.round((hits / total) * 100)}%)` : "n/d";
  const premium = capital > 0 && ratePct > 0 ? formatKz(Math.floor((capital * ratePct) / 100)) : "n/d";

  return (
    <Card className="flex flex-col gap-2.5 p-5" aria-labelledby="impact-title">
      <h2 id="impact-title" className="text-base font-bold">
        Impacto estimado do rascunho
      </h2>
      <p className="tabular text-sm">
        Frequência histórica <strong>{freq}</strong>
      </p>
      <p className="tabular text-sm">
        Prémio para {capital > 0 ? formatKz(capital) : "n/d"}: <strong>{premium}</strong>
      </p>
      <p className="text-caption text-text-2">
        {total > 0 ? `Calculado na estação ${backtest.pixelName}. ` : "O histórico por época vem com cada simulação na API, para a estação da lavra. "}(RN-60)
      </p>
    </Card>
  );
}
