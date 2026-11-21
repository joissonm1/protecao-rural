"use client";
import { FlaskConical } from "lucide-react";
import type { ClientDemoPhase } from "@/types";
import { useClientClock, useSetClientClock } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { CLIENT_DEMO } from "./demo";

const PHASES: { phase: ClientDemoPhase; label: string }[] = [
  { phase: "ADESAO", label: "Adesão" },
  { phase: "EPOCA", label: "Época" },
  { phase: "RESULTADO", label: "Resultado" },
];

/**
 * Faixa SIMULADO do cliente (listrada âmbar), com a fase do relógio da demonstração.
 * Só aparece com mocks e modo demonstração ligados.
 */
export function ClientDemoBand() {
  const clock = useClientClock({ enabled: CLIENT_DEMO });
  const setClock = useSetClientClock();
  if (!CLIENT_DEMO) return null;
  const current = clock.data?.phase;
  return (
    <div
      role="region"
      aria-label="Demonstração"
      className="demo-stripes flex flex-col items-center justify-center gap-x-3 gap-y-1 px-4 py-1 sm:flex-row text-caption font-bold tracking-[.08em] text-warning-fg uppercase print:hidden"
    >
      <span className="flex flex-wrap items-center justify-center gap-x-2 text-center">
        <FlaskConical className="size-3.5" aria-hidden />
        Simulado · dados fictícios
        {clock.data ? <span className="tabular">· relógio {formatDate(clock.data.now)}</span> : null}
      </span>
      <div role="group" aria-label="Fase da demonstração" className="flex gap-1 normal-case tracking-normal">
        {PHASES.map(({ phase, label }) => (
          <button
            key={phase}
            type="button"
            aria-pressed={current === phase}
            disabled={setClock.isPending}
            onClick={() => setClock.mutate({ phase })}
            className={cn(
              "min-h-10 rounded-control border border-warning-fg/40 px-3 text-small font-semibold",
              current === phase ? "bg-warning-fg text-white" : "bg-surface/70 text-warning-fg hover:bg-surface",
            )}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
