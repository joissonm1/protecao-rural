import { ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

/** Marca "NOSSA · Protecção Rural". `inverse` para o painel azul do login (G1). */
export function BrandMark({ inverse = false, className }: { inverse?: boolean; className?: string }) {
  if (inverse) {
    return (
      <div className={cn("flex items-center gap-2.5", className)}>
        <span className="flex size-10 items-center justify-center rounded-control bg-surface">
          <ShieldCheck className="size-5 text-primary" aria-hidden />
        </span>
        <span className="font-display text-lg font-extrabold tracking-[.02em] text-white">NOSSA · Protecção Rural</span>
      </div>
    );
  }
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <span className="flex size-9 items-center justify-center rounded-control bg-primary">
        <ShieldCheck className="size-5 text-accent" aria-hidden />
      </span>
      <div className="leading-[1.1]">
        <div className="font-display text-[15px] font-extrabold tracking-[.02em] text-primary">NOSSA</div>
        <div className="text-caption font-semibold text-secondary">Protecção Rural</div>
      </div>
    </div>
  );
}
