import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * «Página inicial»: volta à landing a partir das entradas (cliente, equipa), do USSD e das páginas públicas
 * (decisão 192). Alvo de 48 px; `inverse` sobre fundo azul.
 */
export function BackHome({ inverse = false, className }: { inverse?: boolean; className?: string }) {
  return (
    <Link
      href="/"
      prefetch={false}
      className={cn(
        "inline-flex min-h-12 items-center gap-2 rounded-control px-2 text-sm font-semibold no-underline",
        inverse ? "text-white hover:bg-white/10 hover:text-white" : "text-primary hover:bg-primary-tint hover:text-primary",
        className,
      )}
    >
      <ArrowLeft className="size-4" aria-hidden />
      Página inicial
    </Link>
  );
}
