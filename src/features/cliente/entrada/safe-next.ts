/** Só aceita caminhos relativos do próprio site ("/…", nunca "//…" nem "/\…") e fora da entrada. */
export function safeNext(next: string | null): string | null {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return null;
  if (next.startsWith("/cliente/entrar") || next.startsWith("/cliente/codigo")) return null;
  return next;
}
