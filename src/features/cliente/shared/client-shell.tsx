"use client";
import { Assistant } from "@/components/shared/assistant";
import { useEffect, useRef } from "react";
import type * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useNotifications } from "@/lib/api";
import { homeFor, useSession } from "@/stores/session";
import { BottomTabs } from "./bottom-tabs";
import { ClientHeader } from "./client-header";
import { FLOW_PREFIXES } from "./nav";
import { OfflineBanner } from "./offline-banner";

/**
 * Layout das telas do cliente com sessão (perfil C): cabeçalho, aviso offline, conteúdo e separadores em baixo.
 * Renova a sessão em cada navegação (30 min sem actividade) e volta a /cliente/entrar quando termina.
 */
export function ClientShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const qc = useQueryClient();
  const token = useSession((s) => s.token);
  const farmer = useSession((s) => s.farmer);
  const role = useSession((s) => s.user?.role);
  const clear = useSession((s) => s.clear);
  const loggingOut = useRef(false);

  useEffect(() => {
    const session = useSession.getState();
    if (!session.touch()) router.replace(`/cliente/entrar?next=${encodeURIComponent(pathname)}`);
    else if (session.user && session.user.role !== "C") router.replace(homeFor(session.user.role));
  }, [pathname, router]);

  // Sessão anulada pela API (401) ou noutro separador: volta à entrada.
  useEffect(() => {
    if (!token && !loggingOut.current) router.replace(`/cliente/entrar?next=${encodeURIComponent(pathname)}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só quando o token muda
  }, [token]);

  if (!token || !farmer || role !== "C") return null;
  return (
    <ShellFrame name={farmer.name} pathname={pathname} onLogout={() => {
      loggingOut.current = true;
      clear();
      qc.removeQueries({ queryKey: ["cliente"] });
      router.replace("/cliente/entrar");
    }}>
      {children}
    </ShellFrame>
  );
}

function ShellFrame({ name, pathname, onLogout, children }: { name: string; pathname: string; onLogout: () => void; children: React.ReactNode }) {
  const notes = useNotifications();
  const unread = (notes.data ?? []).filter((n) => !n.read).length;
  const flow = FLOW_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const printing = pathname.endsWith("/imprimir");
  return (
    <div className="flex min-h-full flex-col bg-bg">
      <ClientHeader name={name} unread={unread} onLogout={onLogout} />
      <OfflineBanner />
      <main key={pathname} className="page-enter flex flex-1 flex-col">{children}</main>
      {flow || printing ? null : <BottomTabs unread={unread} />}
      {flow || printing ? null : (
        // Acima da barra de separadores no telemóvel.
        <div className="contents [&>div]:bottom-[88px] sm:[&>div]:bottom-7">
          <Assistant context="cliente" />
        </div>
      )}
    </div>
  );
}
