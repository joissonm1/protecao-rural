import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/** Chip arredondado do DS. Tons: ok, warn, err, info, neu, gray. */
export const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-chip px-2.5 font-semibold whitespace-nowrap [&_svg]:size-3.5 [&_svg]:shrink-0",
  {
    variants: {
      tone: {
        ok: "bg-success-bg text-success",
        warn: "bg-warning-bg text-warning",
        err: "bg-error-bg text-error",
        info: "bg-info-bg text-info",
        neu: "bg-primary-tint text-primary",
        gray: "bg-neutral-bg text-text-2",
      },
      size: {
        sm: "h-5 text-[11px]",
        md: "h-6 text-caption",
        lg: "h-[30px] text-small",
      },
    },
    defaultVariants: { tone: "gray", size: "md" },
  },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, size, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone, size }), className)} {...props} />;
}
