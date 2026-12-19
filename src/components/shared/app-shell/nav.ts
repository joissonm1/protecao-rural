import {
  Droplet,
  Folder,
  Inbox,
  LayoutDashboard,
  Link2,
  Megaphone,
  MessageCircleDashedIcon,
  Play,
  Satellite,
  SlidersVertical,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { Role } from "@/types";

export type NavItem = { href: string; label: string; icon: LucideIcon; demoOnly?: boolean; also?: string[] };

/** Menu do Gestor (G2–G9), pela ordem e com os ícones das telas. */
export const GESTOR_NAV: NavItem[] = [
  { href: "/gestor", label: "Painel", icon: LayoutDashboard },
  { href: "/gestor/produto", label: "Produto", icon: SlidersVertical },
  { href: "/gestor/carteira", label: "Carteira", icon: Folder },
  { href: "/gestor/sinistros", label: "Sinistros", icon: Droplet },
  { href: "/gestor/pagamentos", label: "Pagamentos", icon: Wallet },
  { href: "/gestor/pedidos", label: "Pedidos", icon: Wallet },
  { href: "/gestor/fontes", label: "Fontes de dados", icon: Satellite },
  { href: "/gestor/chat", label: "NossaAI", icon: MessageCircleDashedIcon },
  { href: "/gestor/auditoria", label: "Auditoria", icon: Link2 },
  { href: "/gestor/novidades", label: "Novidades", icon: Megaphone },
  { href: "/gestor/demo", label: "Modo demonstração", icon: Play, demoOnly: true },
];

/** Menu do Operador (O1, O2). Sinistros em modo leitura (decisão 3). */
export const OPERADOR_NAV: NavItem[] = [
  { href: "/operador", label: "Fila de excepções", icon: Inbox, also: ["/operador/casos"] },
  { href: "/operador/sinistros", label: "Sinistros (leitura)", icon: Droplet },
];

export const NAV_BY_ROLE: Record<Exclude<Role, "C">, NavItem[]> = { G: GESTOR_NAV, O: OPERADOR_NAV };

/** Item activo: correspondência exacta para a raiz do portal, prefixo para o resto. */
export function isActive(pathname: string, href: string, root: string, also: string[] = []) {
  const own = href === root ? pathname === root : pathname === href || pathname.startsWith(`${href}/`);
  return own || also.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}
