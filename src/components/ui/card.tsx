import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Cartão do DS: superfície branca, borda #D5DEE8, raio 12, sem sombra.
 * `soft` (painel da carteira, decisão 59): raio 24, borda subtil, sombra difusa e elevação ao passar o rato.
 */
export function Card({
  className,
  soft = false,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { soft?: boolean }) {
  return (
    <div
      className={cn(
        "bg-surface",
        soft
          ? "rounded-panel border border-border-subtle shadow-card transition-shadow duration-200 hover:shadow-card-hover"
          : "rounded-card border border-border",
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-wrap items-center justify-between gap-3 px-5 pt-5", className)} {...props} />;
}

export function CardTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h2 className={cn("text-section font-bold", className)} {...props} />;
}

export function CardContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-5", className)} {...props} />;
}
