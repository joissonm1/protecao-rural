import type { Role } from "@/types";

/** Rotas do cliente (decisão 36). /cliente/entrar e /cliente/codigo ficam públicas; /ussd também (decisão 51). */
export const CLIENT_PREFIXES = ["/cliente", "/lavra", "/simular", "/adesao", "/apolices", "/chuva", "/notificacoes", "/reclamacao"];
const CLIENT_PUBLIC = ["/cliente/entrar", "/cliente/codigo"];

const under = (pathname: string, prefix: string) => pathname === prefix || pathname.startsWith(`${prefix}/`);
const isRole = (r: string | undefined): r is Role => r === "G" || r === "O" || r === "C";
const homeOf = (r: Role) => (r === "C" ? "/cliente" : r === "O" ? "/operador" : "/gestor");

/**
 * Regra de acesso por rota (doc 10 §3): /gestor/* só G; /operador/* O e também G em modo leitura (decisão 14);
 * rotas do cliente só C (decisões 37 e 51). Devolve o destino da redirecção ou `null` se o perfil pode abrir a rota.
 * Função pura: o middleware aplica-a e os testes cobrem-na.
 * O cookie do perfil é escrito pelo browser, por isso isto só evita mostrar telas ao perfil errado;
 * quem autoriza de facto é a API (ex.: `POST /ops/exceptions/{id}/decision` devolve 403 ao perfil errado;
 * as rotas do cliente exigem o token do agricultor e só devolvem os dados dele).
 * Um perfil desconhecido no cookie é tratado como "sem sessão" (nunca fica em ciclo de redirecções).
 */
export function guardRoute(pathname: string, role: string | undefined, search = ""): string | null {
  if (pathname === "/gestor/entrar") return "/entrar";
  const r = isRole(role) ? role : undefined;

  if (CLIENT_PUBLIC.some((p) => under(pathname, p))) return null;
  if (CLIENT_PREFIXES.some((p) => under(pathname, p))) {
    if (!r) return `/cliente/entrar?next=${encodeURIComponent(pathname + search)}`;
    return r === "C" ? null : homeOf(r);
  }

  const needs = pathname.startsWith("/gestor") ? "G" : pathname.startsWith("/operador") ? "O" : null;
  if (!needs) return null;
  if (!r) return `/entrar?next=${encodeURIComponent(pathname)}`;
  if (r === needs || (needs === "O" && r === "G")) return null;
  return homeOf(r);
}
