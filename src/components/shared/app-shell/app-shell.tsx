"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import type * as React from "react";
import { useDemoClock } from "@/lib/api";
import { homeFor, useSession } from "@/stores/session";
import { useDemoClockStore } from "@/stores/demo-clock";
import type { Role } from "@/types";
import { DemoBand } from "./demo-band";
import { Sidebar } from "./sidebar";

type PortalRole = Exclude<Role, "C">;

/**
 * Layout partilhado do Gestor e do Operador: DemoBand no topo, sidebar à esquerda,
 * conteúdo com padding 28/32/48 e gap 22 (medidas das telas).
 * `roles`: perfis que podem abrir esta área. A sidebar é sempre a do perfil de quem entrou
 * (ex.: o Gestor abre O1 a partir do alerta do G2 e continua com o menu do Gestor).
 * O middleware já bloqueia o perfil errado; aqui renova a sessão e trata a expiração.
 */
export function AppShell({ roles, children }: { roles: PortalRole[]; children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const user = useSession((s) => s.user);
  const clock = useDemoClock();
  const setSimulated = useDemoClockStore((s) => s.setSimulated);
  const allowed = (r?: Role): r is PortalRole => r != null && (roles as Role[]).includes(r);

  // Só em cada navegação (não quando a sessão muda): o "Sair" da Sidebar trata do seu redireccionamento.
  useEffect(() => {
    const session = useSession.getState();
    if (!session.touch()) router.replace(`/entrar?next=${encodeURIComponent(pathname)}`);
    else if (session.user && !(roles as Role[]).includes(session.user.role)) router.replace(homeFor(session.user.role));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `roles` é constante por layout
  }, [pathname, router]);

  useEffect(() => {
    if (clock.data) setSimulated(clock.data.simulated);
  }, [clock.data, setSimulated]);

  if (!user || !allowed(user.role)) return null;
  const role = user.role;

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
