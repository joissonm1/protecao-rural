import * as React from "react";
import { cn } from "@/lib/utils";

const control =
  "w-full rounded-control border border-text-3 bg-surface px-3.5 text-base text-text placeholder:text-text-3 aria-[invalid=true]:border-2 aria-[invalid=true]:border-error disabled:bg-disabled-bg disabled:text-disabled-fg";

/** Campo do DS: 48 px de altura, borda #7A8594, raio 10. Erro: borda 2 px vermelha. */
export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => <input ref={ref} className={cn(control, "h-12", className)} {...props} />,
);
Input.displayName = "Input";

/** Select nativo com o mesmo estilo (G3, G4, G8, O2). */
export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, ...props }, ref) => <select ref={ref} className={cn(control, "h-12 pr-8", className)} {...props} />,
);
Select.displayName = "Select";

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea ref={ref} className={cn(control, "min-h-24 py-3", className)} {...props} />
  ),
);
Textarea.displayName = "Textarea";
