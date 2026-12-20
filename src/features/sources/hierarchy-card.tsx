"use client";
import { Layers } from "lucide-react";
import { StatusBadge } from "@/components/shared";
import { Alert } from "@/components/ui/alert";
import { Card } from "@/components/ui/card";
import { useSourceHierarchy } from "@/lib/api";
import type { SourceTier } from "@/types";

const TIER: Record<SourceTier, string> = {
  ANCORA: "Âncora",
  COMBINADA: "Fonte combinada",
  CONFIRMACAO: "Confirmação independente",
  EVIDENCIA: "Evidência, nunca gatilho",
};

/**
 * G7 · hierarquia das fontes (RN-35): estações INAMET → fonte combinada → confirmação independente → evidência.
 * A fonte que decide é a combinada nacional (D-022): estação INAMET de referência (lavras a ≤ 20 km), senão CHIRPS v3 corrigido.
 */
export function HierarchyCard() {
  const h = useSourceHierarchy();
  if (h.isError)
    return (
      <Alert tone="err">
        Não foi possível carregar a hierarquia das fontes.
      </Alert>
    );
  if (h.isPending)
    return (
      <Card className="p-5 text-sm text-text-2" aria-busy>
        A carregar a hierarquia das fontes…
      </Card>
    );

  const d = h.data;
  return (
    <Card
      className="flex flex-col gap-3.5 p-[22px]"
      aria-label="Hierarquia das fontes"
    >
      <h2 className="flex items-center gap-2 text-section font-bold">
        <Layers className="size-5 text-primary" aria-hidden /> Hierarquia das
        fontes
      </h2>
      <Alert tone={d.decision.decided ? "ok" : "warn"}>
        <strong>Fonte de decisão por lavra:</strong> {d.decision.sourceName}.{" "}
        {d.decision.note}
      </Alert>
      <ol className="m-0 flex list-none flex-col gap-2.5 p-0">
        {d.tiers.map((t, i) => (
          <li
            key={t.sourceId}
            className="flex flex-wrap items-start gap-x-3 gap-y-1 rounded-card border border-border p-3.5"
          >
            <span
              className="flex size-7 shrink-0 items-center justify-center rounded-chip bg-primary-tint text-small font-bold text-primary"
              aria-hidden
            >
              {i + 1}
            </span>
            <span className="min-w-[200px] flex-1 text-sm">
              <strong>{TIER[t.tier]}:</strong> {t.name}
              <br />
              <span className="text-text-2">{t.what}</span>
              <br />
              <span className="text-small text-text-2">{t.note}</span>
            </span>
            <StatusBadge kind="source" status={t.status} />
          </li>
        ))}
      </ol>
      <p className="text-small text-text-2">{d.independenceNote}</p>
    </Card>
  );
}
