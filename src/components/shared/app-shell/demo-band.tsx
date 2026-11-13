"use client";
import { FlaskConical } from "lucide-react";
import { formatDate } from "@/lib/format";
import { useDemoClockStore } from "@/stores/demo-clock";

/** Faixa listrada âmbar no topo de todas as telas do portal (regra do DS). */
export function DemoBand() {
  const simulated = useDemoClockStore((s) => s.simulated);
  return (
    <div
      role="note"
      className="demo-stripes flex h-7 items-center justify-center gap-2 text-caption font-bold tracking-[.08em] text-warning-fg uppercase"
    >
      <FlaskConical className="size-3.5" aria-hidden />
      Ambiente de demonstração · dados fictícios · relógio simulado {formatDate(simulated)}
    </div>
  );
}
