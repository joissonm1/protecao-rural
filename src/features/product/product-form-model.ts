import { DEFAULT_STEPS, MAX_STEPS, MIN_STEPS } from "@/components/domain/payout";
import { RATE_CAP_PCT } from "@/mocks/constants";
import type { InametParams, PctTier, ProductParams, SeverityLevel } from "@/types";

/** Níveis dos três escalões do Anexo A.5, pela ordem da tabela. */
export const TIER_SEVERITIES: SeverityLevel[] = ["LEVE", "MODERADA", "SEVERA"];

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
  /** Direcção do risco. AMBOS (dois pares T/E) ainda não tem formulário: fica para quando a API o publicar. */
  direction: "SECA" | "EXCESSO";
  /** Os 8 parâmetros do INAMET e a zona climática (RN-86). */
  regionName: string;
  climateZoneCode: InametParams["climateZoneCode"];
  crop: string;
  agriculturalCalendar: string;
  cycleDurationDays: string;
  phenologicalPhases: string;
  climateRisk: string;
  relevantIndex: string;
  mostSensitivePhase: string;
  settlementModel: NonNullable<ProductParams["settlementModel"]>;
  earlyPayout: "SIM" | "NAO";
  /**
   * `MM`: T e E em mm fixos para toda a região. `PCT`: limites em % da normal da estação de cada lavra (Anexo A.5),
   * com três escalões (limite % → pagamento %).
   */
  limitMode: "MM" | "PCT";
  tier1Limit: string;
  tier1Pay: string;
  tier2Limit: string;
  tier2Pay: string;
  tier3Limit: string;
  tier3Pay: string;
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
    direction: p.direction === "EXCESSO" ? "EXCESSO" : "SECA",
    regionName: p.inamet?.regionName ?? "",
    climateZoneCode: p.inamet?.climateZoneCode ?? "R5",
    crop: p.inamet?.crop ?? "",
    agriculturalCalendar: p.inamet?.agriculturalCalendar ?? "",
    cycleDurationDays: p.inamet ? String(p.inamet.cycleDurationDays) : "",
    phenologicalPhases: p.inamet?.phenologicalPhases.join(", ") ?? "",
    climateRisk: p.inamet?.climateRisk ?? "",
    relevantIndex: p.inamet?.relevantIndex ?? "Precipitação acumulada",
    mostSensitivePhase: p.inamet?.mostSensitivePhase ?? "",
    settlementModel: p.settlementModel ?? "PARAMETRIC_AUTOMATIC",
    earlyPayout: p.earlyPayout ? "SIM" : "NAO",
    limitMode: p.pctTiers?.length ? "PCT" : "MM",
    ...tierFields(p.pctTiers, p.direction === "EXCESSO"),
  };
}

/** Escalões em texto; sem escalões, os da tabela A.5 como ponto de partida. */
function tierFields(t: PctTier[] | undefined, excess: boolean) {
  const base = t?.length ? t : excess
    ? [{ limitPct: 140, payoutPct: 25 }, { limitPct: 160, payoutPct: 50 }, { limitPct: 180, payoutPct: 100 }]
    : [{ limitPct: 75, payoutPct: 25 }, { limitPct: 60, payoutPct: 50 }, { limitPct: 45, payoutPct: 100 }];
  const f = (i: number, k: "limitPct" | "payoutPct") => (base[i] ? decimals.format(base[i][k]) : "");
  return {
    tier1Limit: f(0, "limitPct"),
    tier1Pay: f(0, "payoutPct"),
    tier2Limit: f(1, "limitPct"),
    tier2Pay: f(1, "payoutPct"),
    tier3Limit: f(2, "limitPct"),
    tier3Pay: f(2, "payoutPct"),
  };
}

/** Escalões lidos do formulário (sem validar). */
export function formTiers(v: FormValues): PctTier[] {
  const rows: [string, string][] = [
    [v.tier1Limit, v.tier1Pay],
    [v.tier2Limit, v.tier2Pay],
    [v.tier3Limit, v.tier3Pay],
  ];
  return rows.map(([l, p], i) => ({ limitPct: parseNumber(l), payoutPct: parseNumber(p), severity: TIER_SEVERITIES[i] }));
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

  for (const k of ["regionName", "crop", "agriculturalCalendar", "phenologicalPhases", "climateRisk", "relevantIndex", "mostSensitivePhase"] as const)
    if (!v[k].trim()) errors[k] = "Preencha este parâmetro do INAMET.";
  const cycle = parseNumber(v.cycleDurationDays);
  if (!(Number.isInteger(cycle) && cycle > 0)) errors.cycleDurationDays = "Indique o ciclo em dias (número inteiro).";

  const pctMode = v.limitMode === "PCT";
  const tiers = formTiers(v);
  if (pctMode) {
    // Anexo A.5: seca com limites a descer (75 → 60 → 45), excesso a subir (140 → 160 → 180); pagamentos a subir.
    const excess = v.direction === "EXCESSO";
    const keys = [
      ["tier1Limit", "tier1Pay"],
      ["tier2Limit", "tier2Pay"],
      ["tier3Limit", "tier3Pay"],
    ] as const;
    tiers.forEach((t, i) => {
      const [lk, pk] = keys[i];
      if (!(t.limitPct > 0)) errors[lk] = "Indique o limite em % da normal (maior que 0).";
      else if (!excess && t.limitPct >= 100) errors[lk] = "Na seca, o limite tem de ficar abaixo de 100% da normal.";
      else if (excess && t.limitPct <= 100) errors[lk] = "No excesso, o limite tem de ficar acima de 100% da normal.";
      else if (i > 0 && tiers[i - 1].limitPct > 0 && (excess ? t.limitPct <= tiers[i - 1].limitPct : t.limitPct >= tiers[i - 1].limitPct))
        errors[lk] = excess ? "Cada escalão tem de ter um limite maior que o anterior." : "Cada escalão tem de ter um limite menor que o anterior.";
      if (!(t.payoutPct > 0 && t.payoutPct <= 100)) errors[pk] = "Indique um pagamento entre 0 e 100% do capital.";
      else if (i > 0 && t.payoutPct <= tiers[i - 1].payoutPct) errors[pk] = "Cada escalão tem de pagar mais do que o anterior.";
    });
  } else {
    if (!(n.t > 0)) errors.triggerMm = "Indique um valor em mm maior que 0.";
    if (!(n.e >= 0)) errors.exitMm = "Indique um valor em mm (0 ou mais).";
    else if (n.t > 0 && v.direction === "SECA" && n.e >= n.t) errors.exitMm = "Na seca, o limiar de saída (E) tem de ser menor que o de activação (T).";
    else if (n.t > 0 && v.direction === "EXCESSO" && n.e <= n.t) errors.exitMm = "No excesso, o limiar de saída (E) tem de ser maior que o de activação (T).";

    if (v.curve === "ESCALOES" && !(Number.isInteger(n.steps) && n.steps >= MIN_STEPS && n.steps <= MAX_STEPS))
      errors.curveSteps = `Indique um número inteiro de escalões entre ${MIN_STEPS} e ${MAX_STEPS}.`;
  }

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
      triggerMm: pctMode ? 0 : n.t,
      exitMm: pctMode ? 0 : n.e,
      curve: pctMode ? "ESCALOES" : v.curve,
      curveSteps: pctMode ? tiers.length : v.curve === "ESCALOES" ? n.steps : toDefaultSteps(n.steps),
      // Lista vazia = limites em mm (o gateway tira a tabela em % da janela).
      pctTiers: pctMode ? tiers : [],
      capitalMin: n.cMin,
      capitalMax: n.cMax,
      ratePct: n.rate,
      subsidyPct: n.subsidy,
      subscriptionOpen: dateIn(v.subscriptionOpen),
      subscriptionClose: dateIn(v.subscriptionClose),
      maxRatePct: n.maxRate,
      direction: v.direction,
      inamet: {
        regionName: v.regionName.trim(),
        climateZoneCode: v.climateZoneCode,
        crop: v.crop.trim(),
        agriculturalCalendar: v.agriculturalCalendar.trim(),
        cycleDurationDays: cycle,
        phenologicalPhases: v.phenologicalPhases.split(",").map((x) => x.trim()).filter(Boolean),
        climateRisk: v.climateRisk.trim(),
        relevantIndex: v.relevantIndex.trim(),
        mostSensitivePhase: v.mostSensitivePhase.trim(),
      },
      settlementModel: v.settlementModel,
      earlyPayout: v.earlyPayout === "SIM",
    },
  };
}

/** Com a curva linear os escalões não contam: guarda o último valor válido, ou o padrão. */
const toDefaultSteps = (n: number) => (Number.isInteger(n) && n >= MIN_STEPS && n <= MAX_STEPS ? n : DEFAULT_STEPS);
