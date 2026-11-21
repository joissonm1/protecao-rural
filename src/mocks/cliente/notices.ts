/**
 * Avisos do cliente (C7) e respectivos SMS. Textos da skill §10 (o Carlos revê; não reescrever o sentido).
 * Os avisos da época (monitorização, chuva, resultado, pagamento) são DERIVADOS do relógio da demonstração:
 * mudar de fase faz aparecer ou desaparecer os avisos, sempre coerentes com a data.
 */
import type { ClientClaim, ClientNotification, IsoDate, Kz, Mm, NotificationKind } from "../../types";
import { formatKz } from "../../lib/format";
import { CLIENT_PHASE_DATES, MOCK_DIRECTION, seasonDates, windowMonthsLabel } from "./clock";
import { payWhen, resultNone, resultRain } from "../../lib/copy/direction";
import { accumulatedAt } from "./rain";
import type { PolicyRec } from "./state";
import { kzAscii, toAscii } from "./util";

export const SMS_PREFIX = "NOSSA RURAL: ";

const mmInt = (v: Mm) => Math.round(v);

/* ---------- Textos (português com acentos para a app/web; o SMS usa toAscii) ---------- */

export const texts = {
  issuedTitle: "Apólice emitida",
  issued: (policyId: string, capital: Kz) => `${policyId} · capital ${formatKz(capital)}.`,
  monitoringTitle: "A protecção está activa",
  monitoring: () => "As chuvas da sua zona estão a ser medidas. A protecção está activa.",
  rainTitle: "Chuva até hoje",
  rain: (mm: Mm, triggerMm: Mm) => `Até hoje choveu ${mmInt(mm)} mm. O limite é ${mmInt(triggerMm)} mm.`,
  resultTitle: "Resultado da época",
  resultPays: (mm: Mm, amount: Kz) => `${resultRain(MOCK_DIRECTION, mmInt(mm))}. Vai receber ${formatKz(amount)}.`,
  resultNoPay: (mm: Mm) => resultNone(MOCK_DIRECTION, mmInt(mm)),
  paidTitle: (amount: Kz) => `Recebeu ${formatKz(amount)}`,
  paid: (amount: Kz, ref: string) => `Recebeu ${formatKz(amount)}. Referência ${ref}.`,
  dataPending: (answerBy: string) => `Os dados da sua zona estão a ser confirmados. Resposta até ${answerBy}.`,
  complaintTitle: "Reclamação recebida",
  complaint: (answerBy: string) => `A sua reclamação está em análise. Resposta até ${answerBy}.`,
};

export const smsTexts = {
  otp: (code: string) => `${SMS_PREFIX}O seu codigo e ${code}. Valido 5 minutos. Nao partilhe este codigo com ninguem.`,
  issued: (policyId: string, capital: Kz, triggerMm: Mm) =>
    `${SMS_PREFIX}Apolice ${policyId} emitida. Capital ${kzAscii(capital)}. Recebe se ${payWhen(MOCK_DIRECTION, mmInt(triggerMm))} (${windowMonthsLabel()}).`,
  /** SMS de um aviso: mesmo texto, sem acentos. */
  fromNotice: (text: string) => `${SMS_PREFIX}${toAscii(text)}`,
};

/* ---------- Avisos derivados da fase ---------- */

export interface DerivedNotice {
  id: string;
  kind: NotificationKind;
  title: string;
  text: string;
  at: IsoDate;
  policyId: string;
}

/** 06:00 de Angola do dia da fase EPOCA (aviso "Chuva até hoje"). */
const rainAlertAt = () => `${CLIENT_PHASE_DATES.EPOCA.slice(0, 10)}T05:00:00Z`;

/**
 * Avisos da época de uma apólice activa, até `nowMs`. `claim` é o sinistro derivado (só existe no resultado).
 */
export function seasonNotices(p: PolicyRec, triggerMm: Mm, claim: ClientClaim | null, nowMs: number): DerivedNotice[] {
  if (p.status !== "ACTIVA" || !p.farmerPaid) return [];
  const d = seasonDates();
  const out: DerivedNotice[] = [];
  const monitorAt = new Date(Date.parse(d.windowStart) + 6 * 3_600_000).toISOString().replace(".000Z", "Z");
  out.push({ id: `${p.id}:MONITORIZACAO`, kind: "MONITORIZACAO", title: texts.monitoringTitle, text: texts.monitoring(), at: monitorAt, policyId: p.id });
  const alertAt = rainAlertAt();
  out.push({
    id: `${p.id}:ALERTA_CHUVA`,
    kind: "ALERTA_CHUVA",
    title: texts.rainTitle,
    text: texts.rain(accumulatedAt(Date.parse(alertAt)).accumulatedMm, triggerMm),
    at: alertAt,
    policyId: p.id,
  });
  if (claim && claim.rainMm !== null) {
    out.push({
      id: `${p.id}:RESULTADO`,
      kind: "RESULTADO",
      title: texts.resultTitle,
      text: claim.amount ? texts.resultPays(claim.rainMm, claim.amount) : texts.resultNoPay(claim.rainMm),
      at: d.resultNoticeAt,
      policyId: p.id,
    });
    if (claim.amount && claim.payment?.status === "CONFIRMADO" && claim.payment.at && claim.payment.reference) {
      out.push({
        id: `${p.id}:PAGAMENTO`,
        kind: "PAGAMENTO",
        title: texts.paidTitle(claim.amount),
        text: texts.paid(claim.amount, claim.payment.reference),
        at: claim.payment.at,
        policyId: p.id,
      });
    }
  }
  return out.filter((n) => Date.parse(n.at) <= nowMs);
}

export const toNotification = (n: DerivedNotice, read: boolean): ClientNotification => ({ ...n, read });
