import { DEFAULT_STEPS, MAX_STEPS, MIN_STEPS } from "@/components/domain/payout";
import { RATE_CAP_PCT } from "@/mocks/constants";
import type { ProductParams } from "@/types";

/** Valores dos campos do G3 como texto, tal como o Gestor os escreve ("01/12", "50 000", "12,9"). */
export type FormValues = {
  windowStart: string;
  windowEnd: string;
  primarySource: string;
  confirmationSource: string;
  triggerMm: string;
  exitMm: string;
  curve: ProductParams["curve"];
  curveSteps: string;
  capitalMin: string;
  capitalMax: string;
  ratePct: string;
  subsidyPct: string;
  subscriptionOpen: string;
  subscriptionClose: string;
  maxRatePct: string;
};

export type FormErrors = Partial<Record<keyof FormValues, string>>;

const decimals = new Intl.NumberFormat("pt-PT", { maximumFractionDigits: 2, useGrouping: false });
const grouped = new Intl.NumberFormat("pt-PT", { maximumFractionDigits: 0, useGrouping: "always" });

/** "12-01" (API) ↔ "01/12" (campo) */
const dateOut = (md: string) => md.split("-").reverse().join("/");
const dateIn = (dm: string) => dm.trim().split("/").reverse().map((x) => x.padStart(2, "0")).join("-");

export function toForm(p: ProductParams): FormValues {
  return {
    windowStart: dateOut(p.windowStart),
    windowEnd: dateOut(p.windowEnd),
    primarySource: p.primarySource,
    confirmationSource: p.confirmationSource,
    triggerMm: decimals.format(p.triggerMm),
    exitMm: decimals.format(p.exitMm),
    curve: p.curve,
    curveSteps: String(p.curveSteps),
    capitalMin: grouped.format(p.capitalMin),
    capitalMax: grouped.format(p.capitalMax),
    ratePct: decimals.format(p.ratePct),
    subsidyPct: decimals.format(p.subsidyPct),
    subscriptionOpen: dateOut(p.subscriptionOpen),
    subscriptionClose: dateOut(p.subscriptionClose),
    maxRatePct: decimals.format(p.maxRatePct),
  };
}

/** "50 000" → 50000, "12,9" → 12.9, "" → NaN */
export function parseNumber(text: string): number {
  const t = text.replace(/[\s ]/g, "").replace(",", ".");
  return t === "" ? Number.NaN : Number(t);
}

const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]; // 29/02 vale: a janela repete-se todos os anos
const validDayMonth = (text: string) => {
  const m = /^(\d{1,2})\/(\d{1,2})$/.exec(text.trim());
  return Boolean(m && Number(m[2]) >= 1 && Number(m[2]) <= 12 && Number(m[1]) >= 1 && Number(m[1]) <= DAYS_IN_MONTH[Number(m[2]) - 1]);
};

const pct = (v: number) => `${decimals.format(v)}%`;

/** Valida os campos. Só devolve `params` se não houver nenhum erro. */
export function parseForm(v: FormValues): { params?: ProductParams; errors: FormErrors } {
  const errors: FormErrors = {};
  const n = {
    t: parseNumber(v.triggerMm),
    e: parseNumber(v.exitMm),
    steps: parseNumber(v.curveSteps),
    cMin: parseNumber(v.capitalMin),
    cMax: parseNumber(v.capitalMax),
    rate: parseNumber(v.ratePct),
    subsidy: parseNumber(v.subsidyPct),
    maxRate: parseNumber(v.maxRatePct),
  };

  for (const k of ["windowStart", "windowEnd", "subscriptionOpen", "subscriptionClose"] as const)
    if (!validDayMonth(v[k])) errors[k] = "Use o formato DD/MM (ex.: 01/12).";
  for (const k of ["primarySource", "confirmationSource"] as const)
    if (!v[k].trim()) errors[k] = "Indique a fonte.";

  if (!(n.t > 0)) errors.triggerMm = "Indique um valor em mm maior que 0.";
  if (!(n.e >= 0)) errors.exitMm = "Indique um valor em mm (0 ou mais).";
  else if (n.t > 0 && n.e >= n.t) errors.exitMm = "O limiar de saída (E) tem de ser menor que o de activação (T).";

  if (v.curve === "ESCALOES" && !(Number.isInteger(n.steps) && n.steps >= MIN_STEPS && n.steps <= MAX_STEPS))
    errors.curveSteps = `Indique um número inteiro de escalões entre ${MIN_STEPS} e ${MAX_STEPS}.`;

  const wholeKz = (x: number) => Number.isInteger(x) && x > 0;
  if (!wholeKz(n.cMin)) errors.capitalMin = "Indique o capital em kwanzas inteiros (RN-57).";
  if (!wholeKz(n.cMax)) errors.capitalMax = "Indique o capital em kwanzas inteiros (RN-57).";
  else if (wholeKz(n.cMin) && n.cMax < n.cMin) errors.capitalMax = "O capital máximo não pode ser menor que o mínimo.";

  if (!(n.rate > 0 && n.rate <= 100)) errors.ratePct = "Indique uma taxa entre 0 e 100%.";
  if (!(n.subsidy >= 0 && n.subsidy <= 100)) errors.subsidyPct = "Indique um subsídio entre 0 e 100%.";

  if (!(n.maxRate > 0)) errors.maxRatePct = "Indique a taxa máxima em %.";
  else if (n.maxRate > RATE_CAP_PCT)
    errors.maxRatePct = `${
      n.rate > 0 && n.rate <= n.maxRate ? `A taxa calculada (${pct(n.rate)}) está dentro do limite, mas o` : "O"
    } máximo não pode passar ${RATE_CAP_PCT}%. Acima disso, o caso vai para o Gestor em vez de limitar o preço.`;
  else if (n.rate > n.maxRate && !errors.ratePct)
    errors.ratePct = `A taxa comercial (${pct(n.rate)}) ultrapassa a taxa máxima (${pct(n.maxRate)}).`;

  if (Object.keys(errors).length) return { errors };
  return {
    errors,
    params: {
      windowStart: dateIn(v.windowStart),
      windowEnd: dateIn(v.windowEnd),
      primarySource: v.primarySource.trim(),
      confirmationSource: v.confirmationSource.trim(),
      triggerMm: n.t,
      exitMm: n.e,
      curve: v.curve,
      curveSteps: v.curve === "ESCALOES" ? n.steps : toDefaultSteps(n.steps),
      capitalMin: n.cMin,
      capitalMax: n.cMax,
      ratePct: n.rate,
      subsidyPct: n.subsidy,
      subscriptionOpen: dateIn(v.subscriptionOpen),
      subscriptionClose: dateIn(v.subscriptionClose),
      maxRatePct: n.maxRate,
    },
  };
}

/** Com a curva linear os escalões não contam: guarda o último valor válido, ou o padrão. */
const toDefaultSteps = (n: number) => (Number.isInteger(n) && n >= MIN_STEPS && n <= MAX_STEPS ? n : DEFAULT_STEPS);
