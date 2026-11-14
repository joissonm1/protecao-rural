/**
 * Utilitários do backend fictício do cliente. TS puro: sem MSW, DOM, React nem Next (a app Expo também o usa).
 */
import type { ClientApiError, RuleCode } from "../../types";

/** Resposta de uma rota do backend fictício. A fachada (MSW ou transporte da app) só a traduz. */
export interface BackendResult<B = unknown> {
  status: number;
  body: B;
  /** "text/plain" só na rota USSD. */
  contentType?: "application/json" | "text/plain";
}

export const ok = <B>(body: B, status = 200): BackendResult<B> => ({ status, body });

export function fail(
  status: number,
  code: string,
  message: string,
  rule?: RuleCode,
  extra: Omit<ClientApiError, "code" | "message" | "rule"> = {},
): BackendResult<ClientApiError> {
  return { status, body: { code, message, ...(rule ? { rule } : {}), ...extra } };
}

export const DAY_MS = 86_400_000;
export const MIN_MS = 60_000;

/** Inteiro aleatório em [0, max). Usa crypto.getRandomValues quando existe (browser, Node ≥ 19, RN com polyfill). */
export function randomInt(max: number): number {
  const c = (globalThis as { crypto?: { getRandomValues?: (a: Uint32Array) => Uint32Array } }).crypto;
  if (c?.getRandomValues) {
    // Rejeição para evitar enviesamento do módulo.
    const limit = Math.floor(0x1_0000_0000 / max) * max;
    const buf = new Uint32Array(1);
    do c.getRandomValues(buf);
    while (buf[0] >= limit);
    return buf[0] % max;
  }
  // Recurso SÓ do mock (ambiente sem crypto): Math.random não é seguro e nunca deve ser usado pela API real.
  return Math.floor(Math.random() * max);
}

/** Código de n algarismos (OTP). */
export const randomDigits = (n: number) => Array.from({ length: n }, () => randomInt(10)).join("");

/** Identificador opaco em hexadecimal (tokens e pedidos de OTP). */
export const randomHex = (n: number) => Array.from({ length: n }, () => randomInt(16).toString(16)).join("");

/**
 * Letras com acento (Latim-1 e Latim Estendido A/B, U+00C0–U+024F) → letra base ASCII. Mapa explícito em vez de
 * `normalize("NFD")`, que depende do ICU e pode faltar no Hermes (app Expo). Gerado a partir do NFD; o teste
 * `security.test.ts` confirma que dá o mesmo resultado em todos os caracteres até U+024F.
 */
const ACCENTED = "ÀÁÂÃÄÅÇÈÉÊËÌÍÎÏÑÒÓÔÕÖÙÚÛÜÝàáâãäåçèéêëìíîïñòóôõöùúûüýÿĀāĂăĄąĆćĈĉĊċČčĎďĒēĔĕĖėĘęĚěĜĝĞğĠġĢģĤĥĨĩĪīĬĭĮįİĴĵĶķĹĺĻļĽľŃńŅņŇňŌōŎŏŐőŔŕŖŗŘřŚśŜŝŞşŠšŢţŤťŨũŪūŬŭŮůŰűŲųŴŵŶŷŸŹźŻżŽžƠơƯưǍǎǏǐǑǒǓǔǕǖǗǘǙǚǛǜǞǟǠǡǦǧǨǩǪǫǬǭǰǴǵǸǹǺǻȀȁȂȃȄȅȆȇȈȉȊȋȌȍȎȏȐȑȒȓȔȕȖȗȘșȚțȞȟȦȧȨȩȪȫȬȭȮȯȰȱȲȳ";
const ASCII_BASE = "AAAAAACEEEEIIIINOOOOOUUUUYaaaaaaceeeeiiiinooooouuuuyyAaAaAaCcCcCcCcDdEeEeEeEeEeGgGgGgGgHhIiIiIiIiIJjKkLlLlLlNnNnNnOoOoOoRrRrRrSsSsSsSsTtTtUuUuUuUuUuUuWwYyYZzZzZzOoUuAaIiOoUuUuUuUuUuAaAaGgKkOoOojGgNnAaAaAaEeEeIiIiOoOoRrRrUuUuSsTtHhAaEeOoOoOoOoYy";
const ACCENT_MAP: Record<string, string> = {};
for (let i = 0; i < ACCENTED.length; i++) ACCENT_MAP[ACCENTED[i]] = ASCII_BASE[i];

/** Tira acentos e cedilhas e troca tudo o que não é ASCII imprimível (USSD e SMS). Sem ICU. */
export function toAscii(s: string): string {
  return s
    .replace(/[\u00c0-\u024f]/g, (c) => ACCENT_MAP[c] ?? c)
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u00a0\u202f]/g, " ")
    .replace(/[–—]/g, "-")
    .replace(/[«»“”]/g, '"')
    .replace(/[^\x20-\x7e\n]/g, "");
}

/** 91760 → "91 760 Kz" com espaço normal (USSD e SMS). */
export const kzAscii = (v: number) => `${String(Math.trunc(v)).replace(/\B(?=(\d{3})+(?!\d))/g, " ")} Kz`;

/** Só os 9 algarismos depois de +244 ("+244 923 456 123" → "923456123"). */
export const normalizePhone = (p: string) => {
  const d = (p ?? "").replace(/\D/g, "");
  return d.length > 9 && d.startsWith("244") ? d.slice(3) : d;
};

/** Telefone angolano válido: 9 algarismos a começar por 9. */
export const isValidPhone = (p: string) => /^9\d{8}$/.test(p);

/** "+244 923 456 123" */
export const formatPhone = (p: string) => `+244 ${p.slice(0, 3)} ${p.slice(3, 6)} ${p.slice(6)}`;

/** "BI004512CU000" → "•••••••••CU000" (mostra só os 5 últimos). */
export const maskDocument = (doc: string) => {
  const d = doc.trim();
  return d.length <= 5 ? "•".repeat(d.length) : `${"•".repeat(d.length - 5)}${d.slice(-5)}`;
};

export const pad6 = (n: number) => String(n).padStart(6, "0");
