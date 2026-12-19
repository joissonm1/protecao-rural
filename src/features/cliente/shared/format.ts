import type { IsoDate } from "@/types";

const TZ = "Africa/Luanda";
/** Formatadores criados uma vez, na primeira utilização (decisão 171: criar um Intl.*Format em cada chamada pesa). */
let dayParts: Intl.DateTimeFormat | undefined;
let mm0: Intl.NumberFormat | undefined;
let mm1: Intl.NumberFormat | undefined;
const parts = (iso: IsoDate) => {
  dayParts ??= new Intl.DateTimeFormat("pt-PT", { timeZone: TZ, day: "numeric", month: "numeric", year: "numeric" });
  const p = dayParts.formatToParts(new Date(iso));
  const get = (t: string) => Number(p.find((x) => x.type === t)?.value);
  return { day: get("day"), month: get("month"), year: get("year") };
};

const MONTHS = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

/** "1/12" (cobertura curta do cartão da apólice). */
export const dayMonthShort = (iso: IsoDate) => {
  const { day, month } = parts(iso);
  return `${day}/${month}`;
};

/** "1/12/2018" (cobertura longa do resumo desktop). */
export const dateShort = (iso: IsoDate) => {
  const { day, month, year } = parts(iso);
  return `${day}/${month}/${year}`;
};

/** "31/10" */
export const ddmm = (iso: IsoDate) => {
  const { day, month } = parts(iso);
  return `${String(day).padStart(2, "0")}/${String(month).padStart(2, "0")}`;
};

/** "1 de Dezembro" (grafia das telas, mês com maiúscula). */
export const dayMonthLong = (iso: IsoDate) => {
  const { day, month } = parts(iso);
  return `${day} de ${MONTHS[month - 1]}`;
};

/** "Setembro" */
export const monthName = (iso: IsoDate) => MONTHS[parts(iso).month - 1];

/** "2018/19" a partir do início da cobertura. */
export const seasonOf = (windowStart: IsoDate) => {
  const { year } = parts(windowStart);
  return `${year}/${String(year + 1).slice(2)}`;
};

/** Mesma data, um ano depois (próxima campanha). */
export const plusOneYear = (iso: IsoDate) => {
  const d = new Date(iso);
  d.setUTCFullYear(d.getUTCFullYear() + 1);
  return d.toISOString();
};

/** "923456123" → "923 456 123" */
export const formatPhone = (p: string) => p.replace(/\D/g, "").replace(/^(\d{3})(\d{3})(\d{3})$/, "$1 $2 $3");

/** Telefone escrito ou colado com indicativo ("+244 923…", "00244…") → os 9 algarismos. */
export function normalizePhone(v: string): string {
  let d = v.replace(/\D/g, "");
  if (d.startsWith("00244")) d = d.slice(5);
  else if (d.startsWith("244") && d.length > 9) d = d.slice(3);
  return d.slice(0, 9);
}

/** Só algarismos (o utilizador pode escrever espaços). */
export const digits = (v: string) => v.replace(/\D/g, "");

/** "1,5" ou "1.5" → 1.5 (NaN se não for número). */
export const parseDecimal = (v: string) => (v.trim() === "" ? Number.NaN : Number(v.trim().replace(",", ".")));

/** Chuva: inteiro sem casas ("142"), senão 1 casa ("195,3"). */
export const mmValue = (v: number) =>
  Number.isInteger(v)
    ? (mm0 ??= new Intl.NumberFormat("pt-PT", { maximumFractionDigits: 1, minimumFractionDigits: 0 })).format(v)
    : (mm1 ??= new Intl.NumberFormat("pt-PT", { maximumFractionDigits: 1, minimumFractionDigits: 1 })).format(v);

/** Iniciais para o avatar ("Ndapandula Shikongo" → "NS"). */
export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0]!.toUpperCase())
    .filter((_, i, a) => i === 0 || i === a.length - 1)
    .join("");

export const firstName = (name: string) => name.split(/\s+/)[0] ?? name;

/** "Bom dia" / "Boa tarde" / "Boa noite" na hora de Angola. */
export function greeting(now = new Date()) {
  const h = Number(new Intl.DateTimeFormat("pt-PT", { timeZone: TZ, hour: "numeric", hourCycle: "h23" }).format(now));
  return h < 12 ? "Bom dia" : h < 19 ? "Boa tarde" : "Boa noite";
}
