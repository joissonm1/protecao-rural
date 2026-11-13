import { NextResponse, type NextRequest } from "next/server";
import { guardRoute } from "@/lib/route-guard";

/**
 * Protecção de rotas por perfil: lê o cookie `pr_role` escrito pela sessão (src/stores/session.ts)
 * e aplica `guardRoute`. A API valida sempre também.
 */
const ROLE_COOKIE = "pr_role";

export function middleware(req: NextRequest) {
  const to = guardRoute(req.nextUrl.pathname, req.cookies.get(ROLE_COOKIE)?.value);
  return to ? NextResponse.redirect(new URL(to, req.url)) : NextResponse.next();
}

export const config = { matcher: ["/gestor/:path*", "/operador/:path*"] };
