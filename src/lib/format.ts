import type { Kz, Mm } from "@/types";

const TZ = "Africa/Luanda";
/**
 * Inteiro com espaço (U+00A0) em todos os milhares, como Intl pt-PT com `useGrouping: "always"`.
 * Feito à mão porque o Hermes (app Expo) não garante `useGrouping: "always"` e o pt-PT não
 * agrupa números de 4 algarismos. Arredonda como o Intl (metade para longe do zero), mantém "-0".
 */
const nf0 = {
  format(v: number): string {
    const sign = v < 0 || Object.is(v, -0) ? "-" : "";
    const digits = String(Math.round(Math.abs(v)));
    return sign + digits.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");
  },
};
/**
 * Formatadores Intl criados uma vez e reutilizados (decisão 171): criar um `Intl.*Format` custa caro e as tabelas,
 * gráficos e a landing chamavam-nos centenas de vezes por ecrã. Também não se criam ao importar o módulo.
 */
const cache = new Map<string, Intl.NumberFormat | Intl.DateTimeFormat>();
function numberFormat(digits: number): Intl.NumberFormat {
  const key = `n${digits}`;
  let f = cache.get(key) as Intl.NumberFormat | undefined;
  if (!f) cache.set(key, (f = new Intl.NumberFormat("pt-PT", { minimumFractionDigits: digits, maximumFractionDigits: digits })));
  return f;
}
function dateFormat(key: string, opts: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  let f = cache.get(key) as Intl.DateTimeFormat | undefined;
  if (!f) cache.set(key, (f = new Intl.DateTimeFormat("pt-PT", { timeZone: TZ, ...opts })));
  return f;
}
const nf1 = { format: (v: number) => numberFormat(1).format(v) };

/** 91760 → "91 760 Kz" */
export const formatKz = (v: Kz) => `${nf0.format(v)} Kz`;

/** 118400000 → "118,4" (número do StatCard, com unidade "M Kz" à parte) */
export const formatMillions = (v: Kz) => nf1.format(v / 1_000_000);

/** 118400000 → "118,4 M Kz" (cartões do painel) */
export const formatKzMillions = (v: Kz) => `${formatMillions(v)} M Kz`;

/** 195.3 → "195,3 mm" */
export const formatMm = (v: Mm) => `${nf1.format(v)} mm`;

/** 1248 → "1 248" */
export const formatInt = (v: number) => nf0.format(v);

/** ISO UTC → "02/04/2019" em hora de Angola */
export const formatDate = (iso: string) =>
  dateFormat("d", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(iso));

/** ISO UTC → "01/04/2019 06:00" em hora de Angola */
export const formatDateTime = (iso: string) =>
  dateFormat("dt", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })
    .format(new Date(iso))
    .replace(",", "");

/** ISO UTC → "02/04/2019 09:14:07" em hora de Angola (auditoria, G8) */
export const formatDateTimeSeconds = (iso: string) =>
  dateFormat("dts", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit" })
    .format(new Date(iso))
    .replace(",", "");

/** 1.5 → "1,5"; −17.21 → "-17,21" */
export const formatNumber = (v: number, digits = 1) =>
  numberFormat(digits).format(v);

/** "12-01" (MM-DD, como a API guarda) → "01/12" */
export const formatDayMonth = (md: string) => md.split("-").reverse().join("/");
