import * as React from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/** Campo com unidade à direita (mm, Kz, %). Aceita as props que o `Field` injecta. */
export const UnitInput = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { unit: string }>(
  ({ unit, className, ...props }, ref) => (
    <div className="relative">
      <Input ref={ref} className={cn("tabular pr-12", className)} {...props} />
      <span className="pointer-events-none absolute top-3.5 right-3.5 text-sm text-text-2">{unit}</span>
    </div>
  ),
);
UnitInput.displayName = "UnitInput";
