import * as React from "react";
import { CircleAlert } from "lucide-react";
import { cn } from "@/lib/utils";

type FieldProps = {
  id: string;
  label: string;
  help?: string;
  error?: string;
  className?: string;
  labelClassName?: string;
  children: React.ReactElement<{ id?: string; "aria-invalid"?: boolean; "aria-describedby"?: string }>;
};

/** Rótulo + controlo + ajuda + erro (DS "Campos"). Liga aria-invalid/aria-describedby ao filho. */
export function Field({ id, label, help, error, className, labelClassName, children }: FieldProps) {
  const describedBy = error ? `${id}-err` : help ? `${id}-help` : undefined;
  return (
    <div className={cn("flex flex-col", className)}>
      <label htmlFor={id} className={cn("mb-1.5 block text-sm font-semibold text-text", labelClassName)}>
        {label}
      </label>
      {React.cloneElement(children, {
        id,
        "aria-invalid": Boolean(error) || Boolean(children.props["aria-invalid"]),
        "aria-describedby": describedBy,
      })}
      {error ? (
        <p id={`${id}-err`} className="mt-1.5 flex items-start gap-1.5 text-small text-error">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          {error}
        </p>
      ) : help ? (
        <p id={`${id}-help`} className="mt-1.5 text-small text-text-2">
          {help}
        </p>
      ) : null}
    </div>
  );
}
