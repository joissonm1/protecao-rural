import type { Kz, Mm } from "@/types";

const TZ = "Africa/Luanda";
const nf0 = new Intl.NumberFormat("pt-PT", { maximumFractionDigits: 0, useGrouping: "always" });
const nf1 = new Intl.NumberFormat("pt-PT", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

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
  new Intl.DateTimeFormat("pt-PT", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric" }).format(
    new Date(iso),
  );

/** ISO UTC → "01/04/2019 06:00" em hora de Angola */
export const formatDateTime = (iso: string) =>
  new Intl.DateTimeFormat("pt-PT", {
    timeZone: TZ,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
    .format(new Date(iso))
    .replace(",", "");

/** ISO UTC → "02/04/2019 09:14:07" em hora de Angola (auditoria, G8) */
export const formatDateTimeSeconds = (iso: string) =>
  new Intl.DateTimeFormat("pt-PT", {
    timeZone: TZ,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  })
    .format(new Date(iso))
    .replace(",", "");

/** 1.5 → "1,5"; −17.21 → "-17,21" */
export const formatNumber = (v: number, digits = 1) =>
  new Intl.NumberFormat("pt-PT", { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v);

/** "12-01" (MM-DD, como a API guarda) → "01/12" */
export const formatDayMonth = (md: string) => md.split("-").reverse().join("/");
