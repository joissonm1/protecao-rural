/**
 * Regras puras do telefone USSD simulado (sem React): texto acumulado, prefixos CON/END e limites do canal.
 * O menu e as respostas vêm sempre da API (`POST /ussd/session`); aqui só se trata o protocolo.
 */
import { USSD_MAX_CHARS, USSD_SERVICE_CODE, USSD_SESSION_MS } from "@/lib/cliente-constants";

export { USSD_MAX_CHARS, USSD_SERVICE_CODE };
export const USSD_SESSION_SEC = Math.round(USSD_SESSION_MS / 1000);

/** Teclas aceites pelo telefone. */
export const USSD_KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"] as const;
export const isUssdKey = (k: string) => (USSD_KEYS as readonly string[]).includes(k);
/** Deixa só 0–9, * e # (para o campo de resposta). */
export const onlyUssdKeys = (v: string) => v.replace(/[^0-9*#]/g, "");
/**
 * Resposta dentro de uma sessão: também letras (o BI/NIF tem letras, ex. 123456789LA; decisão 172), em maiúsculas.
 * Sem «*», que no protocolo separa as respostas do histórico.
 */
export const onlyUssdReply = (v: string) => v.toUpperCase().replace(/[^0-9A-Z#]/g, "");

/** Convenção dos agregadores: as escolhas acumulam-se separadas por "*" ("" → "1" → "1*2"). */
export const nextText = (text: string, reply: string) => (text === "" ? reply : `${text}*${reply}`);

/** O número marcado é o código do serviço? (ignora espaços) */
export const isServiceCode = (dialled: string) => dialled.replace(/\s/g, "") === USSD_SERVICE_CODE;

export interface UssdScreen {
  /** true: a sessão continua (CON); false: terminou (END). */
  more: boolean;
  /** Texto a mostrar, sem o prefixo, cortado a 160 caracteres. */
  body: string;
}

/** "CON …" / "END …" → ecrã. Sem prefixo conhecido, trata como fim de sessão. */
export function parseUssd(raw: string): UssdScreen {
  const m = /^(CON|END) ?([\s\S]*)$/.exec(raw.trim());
  const more = m?.[1] === "CON";
  const body = (m ? m[2] : raw).slice(0, USSD_MAX_CHARS);
  return { more, body };
}

/** Segundos que faltam da sessão (180 s a contar do primeiro pedido). */
export const secondsLeft = (startedAt: number, now: number) =>
  Math.max(0, USSD_SESSION_SEC - Math.floor((now - startedAt) / 1000));

/** "923456123" → "+244 923 456 123" */
export const formatPhone = (p: string) => `+244 ${p.replace(/(\d{3})(\d{3})(\d{3})/, "$1 $2 $3")}`;

/** Telefone angolano: 9 algarismos depois de +244. */
export const isValidPhone = (p: string) => /^\d{9}$/.test(p);
