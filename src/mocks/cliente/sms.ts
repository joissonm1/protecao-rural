/**
 * Caixa de SMS simulada por telefone (RN-37: sempre marcada como simulada).
 * O código OTP SÓ aparece aqui: a API nunca o devolve.
 */
import type { IsoDate, SmsMessage } from "../../types";
import type { ClientState } from "./state";
import { normalizePhone } from "./util";

/** `arrivalMs`: quando chegou à caixa (por defeito, a própria data). */
export function pushSms(s: ClientState, to: string, text: string, at: IsoDate, arrivalMs = Date.parse(at)): SmsMessage {
  s.seq.id += 1;
  const msg: SmsMessage = { id: `SMS-${s.seq.id}`, to: normalizePhone(to), text, at, simulated: true };
  s.sms.push(msg);
  s.arrival.set(msg.id, arrivalMs);
  return msg;
}

/** Ordem da caixa e da lista de avisos: chegada desc (guardados) ou data desc (derivados). */
export const arrivalOf = (s: ClientState, m: { id: string; at: IsoDate }) => s.arrival.get(m.id) ?? Date.parse(m.at);

/** SMS guardados + SMS derivados da fase, do mais recente para o mais antigo. */
export function inboxFor(s: ClientState, phone: string, derived: SmsMessage[]): SmsMessage[] {
  const p = normalizePhone(phone);
  const all = [...s.sms.filter((m) => m.to === p), ...derived.filter((m) => m.to === p)];
  // Ordem estável: data desc, depois ordem de chegada desc.
  return all
    .map((m, i) => ({ m, i }))
    .sort((a, b) => arrivalOf(s, b.m) - arrivalOf(s, a.m) || b.i - a.i)
    .map(({ m }) => m);
}
