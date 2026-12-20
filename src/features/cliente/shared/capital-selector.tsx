"use client";
import { useEffect, useState } from "react";
import type { Kz } from "@/types";
import { formatInt, formatKz } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Passo do capital escolhido à mão (Kz). Os limites vêm do produto (RN-07), nunca do código. */
export const CAPITAL_STEP = 1000;

/**
 * Selector de capital (C3, decisão 201): valor livre entre o mínimo e o máximo do produto, com barra, campo e
 * atalhos. Cada mudança chega logo ao ecrã (pré-visualização) e a cotação da API segue com um pequeno atraso.
 */
export function CapitalSelector({
  options,
  value,
  onChange,
}: {
  /** Opções do produto: a primeira é o mínimo e a última o máximo (RN-07). */
  options: Kz[];
  value: Kz | null;
  onChange: (v: Kz) => void;
}) {
  const min = options[0] ?? 0;
  const max = options[options.length - 1] ?? min;
  const [text, setText] = useState(value ? String(value) : "");
  useEffect(() => setText(value ? String(value) : ""), [value]);

  const clamp = (v: number) => Math.min(max, Math.max(min, Math.round(v / CAPITAL_STEP) * CAPITAL_STEP));
  const typed = Number(text.replace(/\D/g, ""));
  const outside = text !== "" && (typed < min || typed > max);

  if (min === max)
    return (
      <div className="flex flex-col gap-1">
        <span className="font-display text-section font-bold">Quanto quer proteger?</span>
        <span className="tabular text-lg font-semibold">{formatKz(min)}</span>
      </div>
    );

  return (
    <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
      <legend className="mb-1 font-display text-section font-bold">Quanto quer proteger?</legend>

      <div className="flex items-center gap-3">
        <label htmlFor="capital-valor" className="sr-only">
          Capital seguro em kwanzas
        </label>
        <div
          className={cn(
            "flex min-h-12 flex-1 items-center rounded-control border bg-surface px-3.5 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--focus)]",
            outside ? "border-error" : "border-border",
          )}
        >
          <input
            id="capital-valor"
            inputMode="numeric"
            className="tabular w-full bg-transparent text-xl font-extrabold text-primary outline-none"
            value={text === "" ? "" : formatInt(typed)}
            onChange={(e) => {
              const raw = e.target.value.replace(/\D/g, "");
              setText(raw);
              const n = Number(raw);
              if (raw && n >= min && n <= max) onChange(n);
            }}
            onBlur={() => {
              const n = clamp(typed || min);
              setText(String(n));
              onChange(n);
            }}
            aria-describedby="capital-limites"
            aria-invalid={outside || undefined}
          />
          <span className="text-sm font-semibold text-text-2">Kz</span>
        </div>
      </div>

      <input
        type="range"
        min={min}
        max={max}
        step={CAPITAL_STEP}
        value={value ?? max}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label="Capital seguro"
        aria-valuetext={formatKz(value ?? max)}
        className="h-12 w-full cursor-pointer accent-[var(--color-primary)]"
      />
      <p id="capital-limites" className={cn("tabular -mt-2 flex justify-between text-small", outside ? "text-error" : "text-text-2")}>
        <span>Mínimo {formatKz(min)}</span>
        <span>Máximo {formatKz(max)}</span>
      </p>

      <div className="flex flex-wrap gap-2" aria-label="Valores rápidos">
        {options.map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => onChange(v)}
            aria-pressed={v === value}
            className={cn(
              "tabular min-h-12 flex-1 cursor-pointer rounded-control px-2 text-[15px] font-semibold",
              v === value ? "border-2 border-primary bg-primary-tint text-primary" : "border border-border bg-surface",
            )}
          >
            {formatKz(v)}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
