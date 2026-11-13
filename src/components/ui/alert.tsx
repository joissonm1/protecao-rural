import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";

const alertVariants = cva("flex items-start gap-3 rounded-card px-4 py-3.5 text-sm leading-[1.45]", {
  variants: {
    tone: {
      info: "bg-info-bg text-info-fg",
      warn: "bg-warning-bg text-warning-fg",
      err: "bg-error-bg text-error-fg",
      ok: "bg-success-bg text-success-fg",
    },
  },
  defaultVariants: { tone: "info" },
});

const icons = { info: Info, warn: TriangleAlert, err: CircleAlert, ok: CircleCheck };

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof alertVariants> {}

/** Aviso do DS (G1, G3, G6, G8, G9, O2). Sempre com ícone. */
export function Alert({ className, tone = "info", children, ...props }: AlertProps) {
  const Icon = icons[tone ?? "info"];
  return (
    <div role={tone === "err" ? "alert" : "status"} className={cn(alertVariants({ tone }), className)} {...props}>
      <Icon className="mt-0.5 size-[18px] shrink-0" aria-hidden />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
