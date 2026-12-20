"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { Globe, Info, LogOut, PanelLeftClose } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import type { Me } from "@/types";
import { DEMO_MODE } from "@/lib/demo-mode";
import { useSession } from "@/stores/session";
import { cn } from "@/lib/utils";
import { BrandMark } from "../brand";
import { NAV_BY_ROLE, isActive } from "./nav";


function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

/** Menu lateral flutuante de 248 px (decisão 98): marca, navegação por perfil, cartão do utilizador com Sair. */
export function Sidebar({
  user,
  onCollapse,
  className,
}: {
  user: Me & { role: "G" | "O" };
  /** Esconde a barra (só no desktop). */
  onCollapse?: () => void;
  className?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const qc = useQueryClient();
  const clear = useSession((s) => s.clear);
  const items = NAV_BY_ROLE[user.role].filter((i) => DEMO_MODE || !i.demoOnly);
  const root = user.role === "G" ? "/gestor" : "/operador";
  const navRef = useRef<HTMLElement>(null);

  // Com pouca altura a lista rola: manter o item activo à vista.
  useEffect(() => {
    navRef.current?.querySelector<HTMLElement>('[aria-current="page"]')?.scrollIntoView({ block: "nearest" });
  }, [pathname]);

  const logout = () => {
    clear();
    qc.clear();
    router.replace("/entrar");
  };

  return (
    <aside
      className={cn(
        "w-full flex-col gap-2 rounded-panel bg-primary-deep p-4 text-text-on-dark shadow-card lg:w-[248px] lg:shrink-0 lg:overflow-hidden",
        className,
      )}
    >
      <div className={"flex shrink-0 items-center justify-between gap-2 px-1.5 pt-1 pb-5"}>
        <BrandMark inverse />
        {onCollapse ? (
          <button
            type="button"
            onClick={onCollapse}
            aria-label="Esconder a barra lateral"
            className="hidden size-10 shrink-0 cursor-pointer items-center justify-center rounded-control text-text-on-dark transition-colors hover:bg-white/10 hover:text-white lg:flex"
          >
            <PanelLeftClose className="size-5" strokeWidth={1.75} aria-hidden />
          </button>
        ) : null}
      </div>

      <nav ref={navRef} aria-label={user.role === "G" ? "Menu do Gestor" : "Menu do Operador"} className="no-scrollbar -mx-1 flex min-h-0 flex-col gap-1.5 px-1 py-1 lg:flex-1 lg:overflow-y-auto">
        {items.map(({ href, label, icon: Icon, also }) => {
          const active = isActive(pathname, href, root, also);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-12 items-center gap-3 rounded-control px-2 text-sm no-underline transition-colors",
                active
                  ? "bg-accent font-bold text-primary-deep hover:text-primary-deep"
                  : "font-medium text-text-on-dark hover:bg-white/10 hover:text-white",
              )}
            >
              <span
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-tile transition-colors",
                  active ? "bg-primary-deep text-accent" : "bg-white/10 text-text-on-dark",
                )}
              >
                <Icon className="size-[18px]" strokeWidth={1.75} aria-hidden />
              </span>
              <span>{label}</span>
            </Link>
          );
        })}
        {user.role === "O" ? (
          <div className="mt-2 flex gap-1.5 rounded-nav bg-white/10 px-3 py-2.5 text-caption leading-[1.4] text-text-on-dark">
            <Info className="mt-px size-3.5 shrink-0" aria-hidden />
            <span>O Operador não vê nem altera as regras do produto.</span>
          </div>
        ) : null}
      </nav>

      {/* Decisão 192: voltar ao site público. */}
      <Link
        href="/"
        prefetch={false}
        className="mt-auto mb-2 flex min-h-10 shrink-0 items-center gap-2.5 rounded-nav px-3 text-sm font-semibold text-text-on-dark no-underline hover:bg-white/10 hover:text-white"
      >
        <Globe className="size-[18px]" strokeWidth={1.75} aria-hidden />
        Página inicial do site
      </Link>
      <div className="flex shrink-0 items-center gap-2.5 rounded-control bg-white/10 p-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-small font-bold text-primary-deep">
          {initials(user.name)}
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <div className="truncate text-sm font-semibold text-white">{user.name}</div>
          <div className="text-caption text-text-on-dark">{user.title}</div>
        </div>
        <button
          type="button"
          onClick={logout}
          aria-label="Sair"
          className="flex size-10 items-center justify-center rounded-nav text-text-on-dark hover:bg-white/10 hover:text-white"
        >
          <LogOut className="size-[18px]" aria-hidden />
        </button>
      </div>
    </aside>
  );
}
