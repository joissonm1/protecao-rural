"use client";
import type { Kz } from "@/types";
import { formatKz } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Selector de capital (C3): uma fila de opções compactas, uma por opção do produto (decisão 186: menos volume). */
export function CapitalSelector({
  options,
  value,
  onChange,
}: {
  options: Kz[];
  value: Kz | null;
  onChange: (v: Kz) => void;
}) {
  return (
    <fieldset className="m-0 border-0 p-0">
      <legend className="mb-2 font-display text-section font-bold">
        Quanto quer proteger?
      </legend>
      <div
        className={cn(
          "grid gap-2",
          options.length === 3 ? "grid-cols-3" : "grid-cols-2",
        )}
      >
        {options.map((v) => {
          const on = v === value;
          return (
            <label
              key={v}
              className={cn(
                "flex min-h-12 cursor-pointer items-center justify-center rounded-control bg-surface px-2 py-2 text-center has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--focus)]",
                on
                  ? "border-2 border-primary bg-primary-tint"
                  : "border border-border",
              )}
            >
              <input
                type="radio"
                name="capital"
                value={v}
                checked={on}
                onChange={() => onChange(v)}
                className="sr-only"
              />
              <span
                className={cn(
                  "text-[15px] tabular sm:text-base",
                  on
                    ? "font-extrabold text-primary"
                    : "font-semibold text-text",
                )}
              >
                {formatKz(v)}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
