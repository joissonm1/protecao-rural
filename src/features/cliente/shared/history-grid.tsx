import type { ActiveProduct } from "@/types";
import { mmValue } from "./format";
import { cn } from "@/lib/utils";

type History = ActiveProduct["history"];

/** Exemplos da grelha (decisão 47): a época da demonstração, se pagou, e o ano pago mais recente antes dela. */
export function historyExamples(h: History, demoSeason?: string) {
  const paid = h.seasons.filter((s) => s.wouldPay);
  const a = paid.find((s) => s.season === demoSeason) ?? paid[paid.length - 1];
  const b = [...paid].reverse().find((s) => s !== a && (!a || s.season < a.season)) ?? paid.find((s) => s !== a);
  return [b, a].filter(Boolean) as History["seasons"];
}

/** Grelha de 44 anos (C3): uma barra por época, as que teriam pago a cor de aviso; os exemplos ficam anotados. */
export function HistoryGrid({ history, examples }: { history: History; examples: History["seasons"] }) {
  const ex = new Set(examples.map((e) => e.season));
  return (
    <div className="flex flex-col gap-1.5">
      <div
        role="img"
        aria-label={`${history.totalYears} anos, ${history.paidYears} com pagamento`}
        className="grid grid-cols-[repeat(22,minmax(0,1fr))] gap-1"
      >
        {history.seasons.map((s) => (
          <span
            key={s.season}
            title={`${s.season}: ${mmValue(s.rainMm)} mm`}
            className={cn(
              "block h-[18px] rounded-[3px]",
              s.wouldPay ? "bg-warning" : "bg-primary-tint",
              ex.has(s.season) && "outline-2 outline-offset-1 outline-text",
            )}
          />
        ))}
      </div>
      <div aria-hidden className="flex justify-between text-caption text-text-2 tabular">
        <span>{history.seasons[0]?.season}</span>
        <span>{history.seasons[history.seasons.length - 1]?.season}</span>
      </div>
    </div>
  );
}
