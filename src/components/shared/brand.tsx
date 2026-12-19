import { cn } from "@/lib/utils";
import { RuralSymbol } from "./rural-brand";

/**
 * Marca «Protecção Rural» com o símbolo da app (decisões 147 e 149): gota com a espiga de massango e o selo
 * «um produto NOSSA Seguros». `inverse` sobre verde-escuro (login, menu lateral).
 */
export function BrandMark({ inverse = false, className }: { inverse?: boolean; className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <RuralSymbol size={32} tone={inverse ? "onDark" : "onLight"} />
      <div className="leading-[1.1]">
        <div className={cn("whitespace-nowrap font-display text-[16px] font-extrabold tracking-[-.01em]", inverse ? "text-white" : "text-primary")}>Protecção Rural</div>
        <div className={cn("whitespace-nowrap text-[11px] font-semibold", inverse ? "text-text-on-dark" : "text-text-2")}>um produto NOSSA Seguros</div>
      </div>
    </div>
  );
}
