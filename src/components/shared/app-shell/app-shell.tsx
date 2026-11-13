"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import type * as React from "react";
import { useDemoClock } from "@/lib/api";
import { homeFor, useSession } from "@/stores/session";
import { useDemoClockStore } from "@/stores/demo-clock";
import { DemoBand } from "./demo-band";
import { Sidebar } from "./sidebar";

/**
 * Layout partilhado do Gestor e do Operador: DemoBand no topo, sidebar à esquerda,
 * conteúdo com padding 28/32/48 e gap 22 (medidas das telas).
 * O middleware já bloqueia o perfil errado; aqui renova a sessão e trata a expiração.
 */
export function AppShell({ role, children }: { role: "G" | "O"; children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const user = useSession((s) => s.user);
  const clock = useDemoClock();
  const setSimulated = useDemoClockStore((s) => s.setSimulated);

  // Só em cada navegação (não quando a sessão muda): o "Sair" da Sidebar trata do seu redireccionamento.
  useEffect(() => {
    const session = useSession.getState();
    if (!session.touch()) router.replace(`/entrar?next=${encodeURIComponent(pathname)}`);
    else if (session.user && session.user.role !== role) router.replace(homeFor(session.user.role));
  }, [pathname, role, router]);

  useEffect(() => {
    if (clock.data) setSimulated(clock.data.simulated);
  }, [clock.data, setSimulated]);

  if (!user || user.role !== role) return null;

  return (
    <div className="flex min-h-full flex-col bg-bg">
      <DemoBand />
      <div className="flex flex-1 flex-wrap items-stretch">
        <Sidebar user={{ ...user, role }} />
        <main className="flex min-w-0 flex-[999_1_560px] flex-col gap-[22px] px-8 pt-7 pb-12">
          <div className="mx-auto flex w-full max-w-portal flex-col gap-[22px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
