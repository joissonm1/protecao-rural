/**
 * Regras puras do telefone USSD simulado (mesmas de src/features/ussd/ussd-model.ts na web).
 * O menu e as respostas vêm sempre da API (`POST /ussd/session`); aqui só se trata o protocolo.
 */
import { USSD_MAX_CHARS, USSD_SERVICE_CODE, USSD_SESSION_MS } from "@shared/lib/cliente-constants";

export { USSD_MAX_CHARS, USSD_SERVICE_CODE };
export const USSD_SESSION_SEC = Math.round(USSD_SESSION_MS / 1000);

export const USSD_KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"] as const;

/** As escolhas acumulam-se separadas por "*" ("" → "1" → "1*2"). */
export const nextText = (text: string, reply: string) => (text === "" ? reply : `${text}*${reply}`);

export const isServiceCode = (dialled: string) => dialled.replace(/\s/g, "") === USSD_SERVICE_CODE;

export function parseUssd(raw: string): { more: boolean; body: string } {
  const m = /^(CON|END) ?([\s\S]*)$/.exec(raw.trim());
  return { more: m?.[1] === "CON", body: (m ? m[2] : raw).slice(0, USSD_MAX_CHARS) };
}

export const secondsLeft = (startedAt: number, now: number) =>
  Math.max(0, USSD_SESSION_SEC - Math.floor((now - startedAt) / 1000));

export const newSessionId = () => `app-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
