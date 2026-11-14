import { NextResponse, type NextRequest } from "next/server";
import { guardRoute } from "@/lib/route-guard";

/**
 * Protecção de rotas por perfil (doc 10 §3): /gestor/* só G; /operador/* O e também G (decisão 14);
 * rotas do cliente só C (decisão 37). Lê o cookie `pr_role` escrito pela sessão (src/stores/session.ts).
 * A API valida sempre também: isto só evita mostrar telas ao perfil errado.
 * /ussd fica público (simulador da demonstração).
 */
const ROLE_COOKIE = "pr_role";

/** Rotas do cliente (decisão 36). /cliente/entrar e /cliente/codigo ficam públicas. */
const CLIENT_PREFIXES = ["/cliente", "/lavra", "/simular", "/adesao", "/apolices", "/chuva", "/notificacoes", "/reclamacao"];
const CLIENT_PUBLIC = ["/cliente/entrar", "/cliente/codigo"];

const under = (pathname: string, prefix: string) => pathname === prefix || pathname.startsWith(`${prefix}/`);
const homeOf = (role: string) => (role === "C" ? "/cliente" : role === "O" ? "/operador" : "/gestor");

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const role = req.cookies.get(ROLE_COOKIE)?.value;

  // Decisão 5: login comum em /entrar.
  if (pathname === "/gestor/entrar") return NextResponse.redirect(new URL("/entrar", req.url));

  if (CLIENT_PUBLIC.some((p) => under(pathname, p))) return NextResponse.next();

  if (CLIENT_PREFIXES.some((p) => under(pathname, p))) {
    if (!role) {
      const to = new URL("/cliente/entrar", req.url);
      to.searchParams.set("next", pathname + search);
      return NextResponse.redirect(to);
    }
    if (role !== "C") return NextResponse.redirect(new URL(homeOf(role), req.url));
    return NextResponse.next();
  }

  const needs = pathname.startsWith("/gestor") ? "G" : pathname.startsWith("/operador") ? "O" : null;
  if (!needs) return NextResponse.next();

  if (!role) {
    const to = new URL("/entrar", req.url);
    to.searchParams.set("next", pathname);
    return NextResponse.redirect(to);
  }
  // O Gestor pode abrir a área do Operador (alerta "casos em análise" do G2 → O1). O Operador nunca abre /gestor.
  const ok = role === needs || (needs === "O" && role === "G");
  if (!ok) return NextResponse.redirect(new URL(homeOf(role), req.url));
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/gestor/:path*",
    "/operador/:path*",
    "/cliente/:path*",
    "/lavra/:path*",
    "/simular/:path*",
    "/adesao/:path*",
    "/apolices/:path*",
    "/chuva/:path*",
    "/notificacoes/:path*",
    "/reclamacao/:path*",
  ],
};
