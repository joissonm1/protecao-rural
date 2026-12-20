"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Menu, PanelLeftOpen, X } from "lucide-react";
import type * as React from "react";
import { useDemoClock } from "@/lib/api";
import { MOCKING_ENABLED } from "@/lib/api/config";
import { homeFor, useSession } from "@/stores/session";
import { useDemoClockStore } from "@/stores/demo-clock";
import { cn } from "@/lib/utils";
import type { Role } from "@/types";
import { BrandMark } from "../brand";
import { TopBar } from "../top-bar";
import { Sidebar } from "./sidebar";

type PortalRole = Exclude<Role, "C">;

const COLLAPSE_KEY = "pr_sidebar_collapsed";

/**
 * Layout partilhado do Gestor e do Operador: sidebar flutuante à esquerda (escondível),
 * conteúdo com barra de topo (decisão 98).
 * `roles`: perfis que podem abrir esta área. A sidebar é sempre a do perfil de quem entrou
 * (ex.: o Gestor abre O1 a partir do alerta do G2 e continua com o menu do Gestor).
 * O middleware já bloqueia o perfil errado; aqui renova a sessão e trata a expiração.
 */
export function AppShell({ roles, children }: { roles: PortalRole[]; children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const user = useSession((s) => s.user);
  const clock = useDemoClock(MOCKING_ENABLED || user?.role !== "O");
  const setClock = useDemoClockStore((s) => s.setClock);
  const mainRef = useRef<HTMLElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  // Lembra se a barra lateral está escondida (só conveniência; funciona sem armazenamento).
  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(COLLAPSE_KEY) === "1");
    } catch {}
  }, []);
  const toggleCollapsed = (v: boolean) => {
    setCollapsed(v);
    try {
      localStorage.setItem(COLLAPSE_KEY, v ? "1" : "0");
    } catch {}
  };
  const allowed = (r?: Role): r is PortalRole => r != null && (roles as Role[]).includes(r);

  // Só em cada navegação (não quando a sessão muda): o "Sair" da Sidebar trata do seu redireccionamento.
  useEffect(() => {
    const session = useSession.getState();
    if (!session.touch()) router.replace(`/entrar?next=${encodeURIComponent(pathname)}`);
    else if (session.user && !(roles as Role[]).includes(session.user.role)) router.replace(homeFor(session.user.role));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `roles` é constante por layout
  }, [pathname, router]);

  // O scroll é do <main> (a sidebar fica fixa): voltar ao topo em cada rota nova.
  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (clock.data) setClock(clock.data);
  }, [clock.data, setClock]);

  if (!user || !allowed(user.role)) return null;
  const role = user.role;

  return (
    <div className="portal-staff flex min-h-full flex-col bg-bg lg:h-dvh lg:overflow-hidden">
      <div className="flex items-center justify-between px-4 pt-3 lg:hidden">
        <BrandMark />
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-expanded={menuOpen}
          aria-controls="menu-movel"
          aria-label={menuOpen ? "Fechar o menu" : "Abrir o menu"}
          className="flex size-11 cursor-pointer items-center justify-center rounded-control border border-border-subtle bg-surface shadow-card"
        >
          {menuOpen ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
        </button>
      </div>
      <div data-collapsed={collapsed} className="group relative flex flex-1 flex-col gap-4 p-4 lg:min-h-0 lg:flex-row">
        <div id="menu-movel" className={cn(menuOpen ? "block" : "hidden", collapsed ? "lg:hidden" : "lg:block")}>
          <Sidebar user={{ ...user, role }} onCollapse={() => toggleCollapsed(true)} className="flex lg:h-full" />
        </div>
        {collapsed ? (
          <button
            type="button"
            onClick={() => toggleCollapsed(false)}
            aria-label="Mostrar a barra lateral"
            className="absolute top-4 left-4 z-10 hidden size-12 cursor-pointer items-center justify-center rounded-control border border-border-subtle bg-surface text-text-nav shadow-card transition-shadow hover:shadow-card-hover lg:flex"
          >
            <PanelLeftOpen className="size-5" strokeWidth={1.75} aria-hidden />
          </button>
        ) : null}
        <main ref={mainRef} className="flex min-w-0 flex-1 flex-col gap-6 lg:overflow-y-auto lg:px-2 lg:pb-8">
          <div className="mx-auto flex w-full max-w-portal flex-col gap-6">
            <TopBar showPeriod={pathname === "/gestor"} />
            {/* Cada página entra com os blocos em sequência (decisão 169). */}
            <div key={pathname} className="page-enter flex flex-col gap-6">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
