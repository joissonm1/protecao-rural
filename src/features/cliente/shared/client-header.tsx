"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { BrandMark } from "@/components/shared/brand";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { firstName, initials } from "./format";
import { HEADER_NAV, isOn } from "./nav";

/** Cabeçalho do cliente (C-Web-Desktop): marca, navegação (≥ 768 px), avatar e "Sair". */
export function ClientHeader({ name, unread, onLogout }: { name: string; unread: number; onLogout: () => void }) {
  const pathname = usePathname();
  return (
    <header className="border-b border-border bg-surface print:hidden">
      <div className="mx-auto flex max-w-[1200px] items-center gap-4 px-4 py-3 md:gap-6 md:px-6">
        {/* Nome visível + "Início" (WCAG 2.5.3: o nome acessível contém o texto visível); alvo de 48 px. */}
        <Link href="/cliente" className="flex min-h-12 items-center rounded-control">
          <BrandMark />
          <span className="sr-only">Início</span>
        </Link>
        <nav aria-label="Navegação principal" className="hidden flex-1 flex-wrap gap-1 md:flex">
          {HEADER_NAV.map((n) => {
            const on = isOn(pathname, n.match);
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={on ? "page" : undefined}
                className={cn(buttonVariants({ variant: "tertiary", size: "md" }), "min-h-12 text-base", on && "bg-primary-tint")}
              >
                {n.label}
                {"badge" in n && unread > 0 ? (
                  <Badge tone="info" className="h-5" aria-label={`${unread} por ler`}>
                    {unread}
                  </Badge>
                ) : null}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-2.5 text-sm md:ml-0">
          <span aria-hidden className="flex size-[34px] items-center justify-center rounded-full bg-secondary text-small font-bold text-white">
            {initials(name)}
          </span>
          <span className="hidden font-semibold sm:inline">{firstName(name)}</span>
          <Button variant="tertiary" onClick={onLogout} className="min-h-12">
            <LogOut aria-hidden />
            Sair
          </Button>
        </div>
      </div>
    </header>
  );
}
