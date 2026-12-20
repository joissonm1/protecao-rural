"use client";
import { statusLabel } from "@/components/shared";
import { Tabs } from "./tabs";
import { formatInt } from "@/lib/format";
import type { ExceptionCase, ExceptionReason } from "@/types";

export const REASONS = [
  "CONFLITO_FONTES",
  "DADOS_INSUFICIENTES",
  "FONTE_INDISPONIVEL",
  "RECLAMACAO",
  "LIMITE_CARTEIRA",
  "SEGUNDA_OPINIAO",
  "RISCO_DE_BASE",
] as const satisfies readonly ExceptionReason[];

/** Filtros da fila por motivo, com a contagem de cada um: "Todos · 14", "Conflito de fontes · 9"… */
export function ReasonChips({
  value,
  onChange,
  cases,
  controls,
}: {
  value: ExceptionReason | undefined;
  onChange: (v: ExceptionReason | undefined) => void;
  /** Fila completa (sem filtro), para as contagens. */
  cases: ExceptionCase[];
  controls?: string;
}) {
  const count = (r: ExceptionReason) => cases.filter((c) => c.reason === r).length;
  return (
    <Tabs
      label="Motivo"
      controls={controls}
      value={value ?? "TODOS"}
      onChange={(v) => onChange(v === "TODOS" ? undefined : v)}
      items={[
        { value: "TODOS", label: `Todos · ${formatInt(cases.length)}` },
        ...REASONS.map((r) => ({ value: r, label: `${statusLabel("exception", r)} · ${formatInt(count(r))}` })),
      ]}
    />
  );
}
