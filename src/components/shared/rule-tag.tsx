import type { RuleCode } from "@/types";
import { cn } from "@/lib/utils";

/** Código de regra de negócio (RN-xx) mostrado junto de decisões, estados e auditoria. */
export function RuleTag({ rule, className }: { rule: RuleCode; className?: string }) {
  return <span className={cn("font-mono text-caption whitespace-nowrap text-text-2", className)}>{rule}</span>;
}

/** Hash truncado (ex.: 9f3c…a71e) em monoespaçada. */
export function HashText({ value, className }: { value: string; className?: string }) {
  return (
    <span className={cn("font-mono text-caption text-text-2", className)} title={value}>
      {value}
    </span>
  );
}
