"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Info, LogOut, PanelLeftClose } from "lucide-react";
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

/** Menu lateral 220–248 px: marca, navegação por perfil, cartão do utilizador com Sair. */
export function Sidebar({
  user,
  floating = false,
  onCollapse,
  className,
}: {
  user: Me & { role: "G" | "O" };
  /** Sidebar flutuante do painel (decisão 59): afastada das margens, cantos de 24 px e sombra suave. */
  floating?: boolean;
  /** Esconde a barra (só no desktop, aspecto flutuante). */
  onCollapse?: () => void;
  className?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const qc = useQueryClient();
  const clear = useSession((s) => s.clear);
  const items = NAV_BY_ROLE[user.role].filter((i) => DEMO_MODE || !i.demoOnly);
  const root = user.role === "G" ? "/gestor" : "/operador";

  const logout = () => {
    clear();
    qc.clear();
    router.replace("/entrar");
  };

  return (
    <aside
      className={cn(
        floating
          ? "w-full flex-col gap-2 rounded-panel border border-border-subtle bg-surface p-4 shadow-card lg:w-[248px] lg:shrink-0 lg:overflow-y-auto"
          : "flex min-w-[220px] max-w-[248px] flex-[1_1_232px] flex-col gap-1.5 border-r border-border bg-surface px-3.5 py-5 lg:overflow-y-auto",
        className,
      )}
    >
      <div className={cn("flex items-center justify-between gap-2", floating ? "px-1.5 pt-1 pb-5" : "px-1.5 pb-[18px]")}>
        <BrandMark />
        {floating && onCollapse ? (
          <button
            type="button"
            onClick={onCollapse}
            aria-label="Esconder a barra lateral"
            className="hidden size-10 shrink-0 cursor-pointer items-center justify-center rounded-2xl text-text-2 transition-colors hover:bg-primary-tint hover:text-primary lg:flex"
          >
            <PanelLeftClose className="size-5" strokeWidth={1.75} aria-hidden />
          </button>
        ) : null}
      </div>

      <nav aria-label={user.role === "G" ? "Menu do Gestor" : "Menu do Operador"} className={cn("flex flex-col", floating ? "gap-1.5" : "gap-0.5")}>
        {items.map(({ href, label, icon: Icon, also }) => {
          const active = isActive(pathname, href, root, also);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center text-sm no-underline transition-colors",
                floating ? "h-12 gap-3 rounded-2xl px-2" : "h-10 gap-2.5 rounded-nav px-3",
                active
                  ? "bg-primary-tint font-bold text-primary hover:text-primary"
                  : "font-medium text-text-nav hover:bg-surface-muted hover:text-text-nav",
              )}
            >
              {floating ? (
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-tile transition-colors",
                    active ? "bg-primary text-white" : "bg-surface-muted text-text-nav",
                  )}
                >
                  <Icon className="size-[18px]" strokeWidth={1.75} aria-hidden />
                </span>
              ) : (
                <Icon className="size-[18px] shrink-0" strokeWidth={1.75} aria-hidden />
              )}
              <span>{label}</span>
            </Link>
          );
        })}
        {user.role === "O" ? (
          <div className="mt-2 flex gap-1.5 rounded-nav bg-bg px-3 py-2.5 text-caption leading-[1.4] text-text-2">
            <Info className="mt-px size-3.5 shrink-0" aria-hidden />
            <span>O Operador não vê nem altera as regras do produto.</span>
          </div>
        ) : null}
      </nav>

      <div
        className={cn(
          "mt-auto flex items-center gap-2.5",
          floating ? "rounded-2xl bg-surface-muted p-3" : "border-t border-border-subtle px-1.5 pt-3",
        )}
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-small font-bold text-white">
          {initials(user.name)}
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <div className="truncate text-sm font-semibold">{user.name}</div>
          <div className="text-caption text-text-2">{user.title}</div>
        </div>
        <button
          type="button"
          onClick={logout}
          aria-label="Sair"
          className="flex size-10 items-center justify-center rounded-nav text-text-2 hover:bg-primary-tint"
        >
          <LogOut className="size-[18px]" aria-hidden />
        </button>
      </div>
    </aside>
  );
}
