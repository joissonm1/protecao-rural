import Link from "next/link";
import { cn } from "@/lib/utils";

/** Páginas legais do site (decisão 117). Usadas no rodapé da landing, nas páginas legais e no aviso de cookies. */
export const LEGAL_PAGES = [
  { href: "/privacidade", label: "Privacidade" },
  { href: "/termos", label: "Termos e condições" },
  { href: "/reembolso", label: "Reembolso" },
  { href: "/cookies", label: "Cookies" },
  { href: "/acessibilidade", label: "Acessibilidade" },
] as const;

export function LegalLinks({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <nav aria-label="Informação legal" className={className}>
      <ul className="flex flex-wrap gap-x-5 gap-y-2">
        {LEGAL_PAGES.map((p) => (
          <li key={p.href}>
            <Link prefetch={false}
              href={p.href}
              className={cn(
                "inline-flex min-h-10 items-center underline underline-offset-4",
                tone === "dark" ? "text-text-on-dark hover:text-white" : "text-primary hover:text-primary-hover",
              )}
            >
              {p.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
