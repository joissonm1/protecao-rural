"use client";
import { useId } from "react";
import type { DecisionKind } from "@/types";
import { cn } from "@/lib/utils";

export type DecisionOption = { value: DecisionKind; title: string; description: string };

/** Opções do O2 (Aprovar · Recusar · Aguardar dados). Reutilizadas no modal RN-54 do G2. */
export const DECISION_OPTIONS: DecisionOption[] = [
  { value: "APROVAR", title: "Aprovar", description: "Pagar com a fonte escolhida" },
  { value: "RECUSAR", title: "Recusar", description: "Não há pagamento; o cliente é notificado" },
  { value: "AGUARDAR", title: "Aguardar dados", description: "Definir um prazo para nova avaliação" },
];

export const decisionSubmitLabel = (v: DecisionKind) =>
  v === "APROVAR" ? "Aprovar pagamento" : v === "RECUSAR" ? "Recusar" : "Guardar e aguardar";

/** Cartões de escolha única (radio). Seleccionado: borda 2 px verde + anel verde-claro. */
export function DecisionOptions({
  value,
  onChange,
  options = DECISION_OPTIONS,
  legend = "Escolha uma opção",
}: {
  value: DecisionKind;
  onChange: (v: DecisionKind) => void;
  options?: DecisionOption[];
  legend?: string;
}) {
  const name = useId();
  return (
    <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
      <legend className="mb-1.5 text-sm font-semibold">{legend}</legend>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-2.5">
        {options.map((o) => {
          const on = o.value === value;
          return (
            <label
              key={o.value}
              className={cn(
                "flex min-h-[72px] cursor-pointer flex-col items-start gap-1 rounded-card bg-surface px-4 py-3.5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--focus)]",
                on ? "border-2 border-primary shadow-focus-soft" : "border border-text-3",
              )}
            >
              <input
                type="radio"
                name={name}
                value={o.value}
                checked={on}
                onChange={() => onChange(o.value)}
                className="sr-only"
              />
              <span className="text-[15px] font-semibold">{o.title}</span>
              <span className="text-small text-text-2">{o.description}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
