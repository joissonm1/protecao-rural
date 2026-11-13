import type { Kz } from "@/types";
import { formatInt } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Valor em Kz grande (28–36 px) com a unidade ao lado. */
export function KzAmount({ value, size = "lg", className }: { value: Kz; size?: "md" | "lg" | "xl"; className?: string }) {
  return (
    <span className={cn("inline-flex items-baseline gap-1.5", className)}>
      <span
        className={cn(
          "font-display font-extrabold tabular",
          size === "md" ? "text-[28px]" : size === "lg" ? "text-[36px]" : "text-[44px]",
        )}
      >
        {formatInt(value)}
      </span>
      <span className="font-bold">Kz</span>
    </span>
  );
}
