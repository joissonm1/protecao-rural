import { Bell, FileText, House } from "lucide-react";

/** Navegação do cliente: cabeçalho (≥ 768 px) e separadores em baixo (< 768 px). */
export const HEADER_NAV = [
  { href: "/simular", label: "Simular", match: ["/simular", "/lavra", "/adesao"] },
  { href: "/apolices", label: "A minha apólice", match: ["/apolices", "/chuva"] },
  { href: "/notificacoes", label: "Avisos", match: ["/notificacoes", "/reclamacao"], badge: true },
] as const;

export const TABS = [
  { href: "/cliente", label: "Início", icon: House, match: ["/cliente", "/simular", "/lavra"] },
  { href: "/apolices", label: "Apólice", icon: FileText, match: ["/apolices", "/chuva"] },
  { href: "/notificacoes", label: "Avisos", icon: Bell, match: ["/notificacoes", "/reclamacao"], badge: true },
] as const;

export const isOn = (pathname: string, match: readonly string[]) =>
  match.some((m) => pathname === m || pathname.startsWith(`${m}/`));

/** Fluxos com acção fixa em baixo (sem separadores no telemóvel). */
export const FLOW_PREFIXES = ["/lavra", "/simular", "/adesao"];

