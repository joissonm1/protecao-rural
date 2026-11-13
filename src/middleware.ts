import { NextResponse, type NextRequest } from "next/server";

/**
 * Protecção de rotas por perfil (doc 10 §3): /gestor/* só G, /operador/* só O.
 * Lê o cookie `pr_role` escrito pela sessão (src/stores/session.ts).
 * A API valida sempre também: isto só evita mostrar telas ao perfil errado.
 */
const ROLE_COOKIE = "pr_role";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const role = req.cookies.get(ROLE_COOKIE)?.value;

  // Decisão 5: login comum em /entrar.
  if (pathname === "/gestor/entrar") return NextResponse.redirect(new URL("/entrar", req.url));

  const needs = pathname.startsWith("/gestor") ? "G" : pathname.startsWith("/operador") ? "O" : null;
  if (!needs) return NextResponse.next();

  if (!role) {
    const to = new URL("/entrar", req.url);
    to.searchParams.set("next", pathname);
    return NextResponse.redirect(to);
  }
  if (role !== needs) return NextResponse.redirect(new URL(role === "O" ? "/operador" : "/gestor", req.url));
  return NextResponse.next();
}

export const config = { matcher: ["/gestor/:path*", "/operador/:path*"] };
