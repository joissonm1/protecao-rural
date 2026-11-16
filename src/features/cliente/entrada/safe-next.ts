const ORIGIN = "http://mesmo-site.invalid";

/**
 * Destino depois do código OTP (decisão 58). Só aceita caminhos relativos do próprio site: começa por "/",
 * sem "//", "/\", barras invertidas, espaços nem caracteres de controlo (o browser apaga tabs e quebras de linha,
 * por isso "/\t/evil.com" viraria "//evil.com"), e que continuam no mesmo site depois de resolvidos.
 * Recusa também a própria entrada (/cliente/entrar, /cliente/codigo) para não haver ciclo.
 */
export function safeNext(next: string | null | undefined): string | null {
  if (!next || next.length > 512 || !next.startsWith("/")) return null;
  if (next.startsWith("//") || /[\\\s\u0000-\u001f\u007f]/.test(next)) return null;
  let url: URL;
  try {
    url = new URL(next, ORIGIN);
  } catch {
    return null;
  }
  if (url.origin !== ORIGIN) return null;
  const path = url.pathname;
  if (path.startsWith("/cliente/entrar") || path.startsWith("/cliente/codigo")) return null;
  return `${path}${url.search}${url.hash}`;
}
