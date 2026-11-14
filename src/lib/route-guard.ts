import type { Role } from "@/types";

/**
 * Regra de acesso por rota (doc 10 §3): /gestor/* só G; /operador/* O e também G em modo leitura (decisão 14).
 * Devolve o destino da redirecção ou `null` se o perfil pode abrir a rota. Função pura: o middleware aplica-a e os testes cobrem-na.
 * O cookie do perfil é escrito pelo browser, por isso isto só evita mostrar telas ao perfil errado;
 * quem autoriza de facto é a API (ex.: `POST /ops/exceptions/{id}/decision` devolve 403 ao perfil errado).
 */
export function guardRoute(pathname: string, role: string | undefined): string | null {
  if (pathname === "/gestor/entrar") return "/entrar";
  const needs = pathname.startsWith("/gestor") ? "G" : pathname.startsWith("/operador") ? "O" : null;
  if (!needs) return null;
  if (!role) return `/entrar?next=${encodeURIComponent(pathname)}`;
  const r = role as Role;
  if (r === needs || (needs === "O" && r === "G")) return null;
  return r === "O" ? "/operador" : r === "G" ? "/gestor" : "/entrar";
}
