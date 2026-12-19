"use client";
import type { Kz } from "@/types";
import { formatKz } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Selector de capital (C3): cartões grandes de rádio, um por opção do produto. */
export function CapitalSelector({ options, value, onChange }: { options: Kz[]; value: Kz | null; onChange: (v: Kz) => void }) {
  return (
    <fieldset className="m-0 border-0 p-0">
      <legend className="mb-3 font-display text-section font-bold">Quanto quer proteger?</legend>
      <div className="grid grid-cols-2 gap-3">
        {options.map((v) => {
          const on = v === value;
          return (
            <label
              key={v}
              className={cn(
                "flex min-h-[76px] cursor-pointer flex-col items-start gap-1 rounded-card bg-surface px-4 py-3.5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--focus)]",
                on ? "border-2 border-primary shadow-focus-soft" : "border border-text-3",
              )}
            >
              <input type="radio" name="capital" value={v} checked={on} onChange={() => onChange(v)} className="sr-only" />
              <span className="text-small font-semibold text-text-2">Capital</span>
              <span className="text-[22px] font-extrabold text-primary tabular">{formatKz(v)}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
