/**
 * Datas em hora de Angola (WAT, UTC+1 fixo, sem horário de Verão).
 * Feito à mão para não depender do suporte de fusos do Intl no Hermes.
 */
const WAT_OFFSET_MS = 60 * 60 * 1000;
const pad = (n: number) => String(n).padStart(2, "0");
const MONTHS = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

function toWat(iso: string | number): Date {
  return new Date(new Date(iso).getTime() + WAT_OFFSET_MS);
}

/** ISO → "dd/mm/aaaa" */
export function formatDateWat(iso: string): string {
  const d = toWat(iso);
  return `${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`;
}

/** ISO → "dd/mm/aaaa · hh:mm" (cartões de aviso) */
export function formatDateTimeWat(iso: string, sep = " · "): string {
  const d = toWat(iso);
  return `${formatDateWat(iso)}${sep}${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
}

/** ISO → "1/12" (cobertura "1/12 – 31/3") */
export function formatDayMonthShort(iso: string): string {
  const d = toWat(iso);
  return `${d.getUTCDate()}/${d.getUTCMonth() + 1}`;
}

/** ISO → "dd/mm" */
export function formatDayMonth(iso: string): string {
  const d = toWat(iso);
  return `${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)}`;
}

/** ISO → "1 de Dezembro" */
export function formatDayMonthLong(iso: string): string {
  const d = toWat(iso);
  return `${d.getUTCDate()} de ${MONTHS[d.getUTCMonth()]}`;
}

/** ISO → "Setembro" */
export function monthName(iso: string): string {
  return MONTHS[toWat(iso).getUTCMonth()];
}

/** ISO → ano em hora de Angola */
export function yearWat(iso: string): number {
  return toWat(iso).getUTCFullYear();
}

/** O mesmo dia, n anos depois (ISO). */
export function addYears(iso: string, n: number): string {
  const d = new Date(iso);
  d.setUTCFullYear(d.getUTCFullYear() + n);
  return d.toISOString();
}

/** ISO → { day: "dd/mm", time: "hh:mm" } para o aviso offline. */
export function formatSavedAt(iso: string): { day: string; time: string } {
  const d = toWat(iso);
  return { day: `${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)}`, time: `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}` };
}

/** Hora da cópia guardada com ano, para o estado "Está sem Internet": { date: "10/02/2027", time: "06:00" }. */
export function formatSavedAtFull(iso: string): { date: string; time: string } {
  const d = toWat(iso);
  const { day, time } = formatSavedAt(iso);
  return { date: `${day}/${d.getUTCFullYear()}`, time };
}

/** Segundos → "0:42" (contagem do reenvio do código). */
export function formatCountdown(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${pad(s % 60)}`;
}

/** Época de uma janela de cobertura: início 1/12/2018 → "2018/19" */
export function seasonLabel(windowStartIso: string): string {
  const y = yearWat(windowStartIso);
  return `${y}/${String(y + 1).slice(2)}`;
}
