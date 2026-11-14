"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

export type TabItem<V extends string> = { value: V; label: React.ReactNode };

/**
 * Separadores em forma de chips (O1 "Motivo"; decisão 12). Selecção única, controlada.
 * Teclado: setas, Home e End movem a selecção (roving tabindex). Seleccionado: fundo azul com texto branco.
 * `controls`: id da região que o separador filtra (aria-controls).
 */
export function Tabs<V extends string>({
  label,
  value,
  onChange,
  items,
  controls,
  className,
}: {
  label: string;
  value: V;
  onChange: (v: V) => void;
  items: TabItem<V>[];
  controls?: string;
  className?: string;
}) {
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    const last = items.length - 1;
    const next = e.key === "ArrowRight" ? (i === last ? 0 : i + 1) : e.key === "ArrowLeft" ? (i === 0 ? last : i - 1) : e.key === "Home" ? 0 : e.key === "End" ? last : null;
    if (next === null) return;
    e.preventDefault();
    onChange(items[next].value);
    refs.current[next]?.focus();
  };

  return (
    <div role="tablist" aria-label={label} className={cn("flex flex-wrap gap-1.5", className)}>
      {items.map((t, i) => {
        const on = t.value === value;
        return (
          <button
            key={t.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            aria-selected={on}
            aria-controls={controls}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(t.value)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cn(
              "inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-control px-3.5 text-sm leading-none font-semibold whitespace-nowrap transition-colors",
              on ? "bg-primary text-white" : "bg-transparent text-primary hover:bg-primary-tint",
            )}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}
