import { Check } from "lucide-react";
import type { ClientPolicy } from "@/types";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

const sub = (p: ClientPolicy, t: ClientPolicy["timeline"][number]) => {
  if (t.step === "APOLICE") return t.at ? formatDate(t.at) : null;
  if (t.step === "MONITORIZACAO") return `Até ${formatDate(p.windowEnd)}`;
  if (t.step === "AVALIACAO") return t.at ? formatDate(t.at) : `Depois de ${formatDate(p.windowEnd)}`;
  return t.at ? formatDate(t.at) : "Até 10 dias depois";
};

/** "Onde estamos": apólice → monitorização → avaliação → pagamento (estados da API). */
export function ProcessTimeline({ policy }: { policy: ClientPolicy }) {
  const items = policy.timeline;
  return (
    <section aria-label="Estado do processo" className="flex flex-col gap-3 rounded-card border border-border bg-surface p-4">
      <h2 className="label-caps font-sans">Onde estamos</h2>
      <ol className="flex flex-col">
        {items.map((t, i) => {
          const done = t.state === "FEITO";
          const current = t.state === "ACTUAL";
          return (
            <li key={t.step} className="flex gap-3" aria-current={current ? "step" : undefined}>
              <span className="flex flex-col items-center">
                <span
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-full",
                    done ? "bg-success text-white" : current ? "border-2 border-primary bg-surface" : "border-2 border-border bg-surface",
                  )}
                >
                  {done ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : null}
                </span>
                {i < items.length - 1 ? <span className={cn("min-h-[18px] w-0.5 flex-1", done ? "bg-success" : "bg-border")} /> : null}
              </span>
              <div className="pb-3">
                <div className={cn("font-semibold", t.state === "POR_FAZER" && "text-text-2")}>
                  {t.label}
                  <span className="sr-only">{done ? " (feito)" : current ? " (a decorrer)" : " (por fazer)"}</span>
                </div>
                {sub(policy, t) ? <div className="text-small text-text-2 tabular">{sub(policy, t)}</div> : null}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
