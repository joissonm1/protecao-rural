import { NextResponse, type NextRequest } from "next/server";
import { guardRoute } from "@/lib/route-guard";

/**
 * Protecção de rotas por perfil (doc 10 §3): /gestor/* só G; /operador/* O e também G (decisão 14);
 * rotas do cliente só C (decisões 37 e 51). Lê o cookie `pr_role` escrito pela sessão (src/stores/session.ts).
 * A regra está em `guardRoute` (src/lib/route-guard.ts, com testes). A API valida sempre também: o cookie é
 * escrito pelo browser, por isso isto só evita mostrar telas ao perfil errado. /ussd fica público (simulador).
 */
const ROLE_COOKIE = "pr_role";

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const to = guardRoute(pathname, req.cookies.get(ROLE_COOKIE)?.value, search);
  return to ? NextResponse.redirect(new URL(to, req.url)) : NextResponse.next();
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
