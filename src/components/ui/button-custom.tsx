import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/** Botões do DS: principal, secundário, terciário, recusar (danger). Normal 48 px, sm 40 px. */
export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-control border border-transparent font-semibold leading-none whitespace-nowrap no-underline cursor-pointer transition-[color,background-color,border-color,transform] duration-150 active:scale-[.98] disabled:active:scale-100 motion-reduce:active:scale-100 disabled:cursor-not-allowed disabled:bg-disabled-bg disabled:text-disabled-fg disabled:border-transparent [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-primary text-white hover:bg-primary-hover hover:text-white",
        secondary: "bg-surface text-primary border-primary hover:bg-primary-tint hover:text-primary",
        tertiary: "bg-transparent text-primary hover:bg-primary-tint hover:text-primary",
        danger: "bg-error text-white hover:text-white",
      },
      size: {
        md: "min-h-12 px-5 text-base",
        sm: "min-h-10 px-3.5 text-sm",
        icon: "size-10",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
  VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
  },
);
Button.displayName = "Button";
