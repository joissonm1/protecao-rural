/**
 * Leitura do `configJson` versionado de um produto do backend (ProductVersion). Os limiares, a janela,
 * o capital e o subsídio vêm SEMPRE daqui (regra 1 do CLAUDE.md): nada disto está escrito no front.
 */
import type { InametParams, PctTier, ProductDirection, ProductParams, SeverityLevel } from "../../../types";
import { CONFIRMATION_SOURCE, DECISION_SOURCE, direction, num, num0, sourceName } from "./util";

export type Raw = Record<string, any>;

export interface Breakpoint {
  rainfallMm: number;
  payoutPct: number;
  severity: SeverityLevel;
}

export interface ParsedConfig {
  windowStart: string;
  windowEnd: string;
  windowLabel: string;
  triggerMm: number;
  exitMm: number;
  curve: "LINEAR" | "ESCALOES";
  curveSteps: number;
  breakpoints: Breakpoint[];
  capitalMin: number;
  capitalMax: number;
  subsidyPct: number;
  maxRatePct: number;
  minRatePct: number;
  loadingPct: number;
  subscriptionOpen: string;
  subscriptionClose: string;
  direction: ProductDirection;
  inamet?: InametParams;
  earlyPayout: boolean;
  settlementModel: ProductParams["settlementModel"];
  /** Limites em % da normal (Anexo A.5); com eles, `triggerMm` e `exitMm` valem 0 até haver uma lavra. */
  pctTiers?: PctTier[];
}

/** Marca do backend para T e E que dependem da estação de referência (`PCT_OF_NORMAL_PLACEHOLDER`). */
export const PCT_OF_NORMAL_PLACEHOLDER = "POR_LOCALIZACAO";

function parseTiers(w: Raw): PctTier[] | undefined {
  const tiers = (w.pctOfNormal as Raw | undefined)?.tiers as Raw[] | undefined;
  if (!tiers?.length) return undefined;
  return tiers.map((t) => ({ limitPct: num0(t.limitPct), payoutPct: num0(t.payoutPct), severity: (t.severity ?? "LEVE") as SeverityLevel }));
}

export function parseConfig(cfg: Raw | null | undefined): ParsedConfig {
  const c = cfg ?? {};
  const w: Raw = (c.windows as Raw[] | undefined)?.[0] ?? {};
  const bps: Breakpoint[] = ((w.breakpoints as Raw[] | undefined) ?? []).map((b) => ({
    rainfallMm: num0(b.rainfallMm),
    payoutPct: num0(b.payoutPct),
    severity: (b.severity ?? "SEM_EVENTO") as SeverityLevel,
  }));
  const curve = w.curveMode === "ESCALOES" ? "ESCALOES" : "LINEAR";
  return {
    windowStart: w.startMonthDay ?? "12-01",
    windowEnd: w.endMonthDay ?? "03-31",
    windowLabel: w.label ?? "",
    triggerMm: num0(w.triggerT),
    exitMm: num0(w.exitE),
    curve,
    curveSteps: Math.max(bps.length - 1, 1),
    breakpoints: bps,
    capitalMin: num0(c.minCapitalKz),
    capitalMax: num0(c.maxCapitalKz),
    subsidyPct: num0(c.defaultSubsidyPct),
    maxRatePct: num0(c.maxRatePct),
    minRatePct: num0(c.minRatePct),
    loadingPct: num0(c.loadingPct),
    subscriptionOpen: c.subscriptionStartMonthDay ?? "09-15",
    subscriptionClose: c.subscriptionEndMonthDay ?? "10-31",
    direction: direction(w.direction ?? c.direction),
    inamet: c.inametParams as InametParams | undefined,
    earlyPayout: Boolean(c.earlyPayout?.enabled),
    settlementModel: c.settlementModel ?? "PARAMETRIC_AUTOMATIC",
    pctTiers: parseTiers(w),
  };
}

/** Parâmetros do G3 a partir da configuração do backend. */
export function toProductParams(p: ParsedConfig, ratePct: number | null = null): ProductParams {
  return {
    windowStart: p.windowStart,
    windowEnd: p.windowEnd,
    primarySource: sourceName(DECISION_SOURCE),
    confirmationSource: sourceName(CONFIRMATION_SOURCE),
    triggerMm: p.triggerMm,
    exitMm: p.exitMm,
    curve: p.curve,
    curveSteps: p.curveSteps,
    capitalMin: p.capitalMin,
    capitalMax: p.capitalMax,
    ratePct: ratePct ?? p.minRatePct,
    subsidyPct: p.subsidyPct,
    subscriptionOpen: p.subscriptionOpen,
    subscriptionClose: p.subscriptionClose,
    maxRatePct: p.maxRatePct,
    direction: p.direction,
    inamet: p.inamet,
    settlementModel: p.settlementModel,
    earlyPayout: p.earlyPayout,
    pctTiers: p.pctTiers,
  };
}

const SEVERITIES: SeverityLevel[] = ["LEVE", "MODERADA", "SEVERA", "MAXIMA"];

/**
 * Nova `configJson` a partir da versão de base e dos parâmetros editados no G3. Os pontos da curva
 * (breakpoints) repartem o intervalo T→E em `curveSteps` partes iguais; o motor do backend valida-os.
 */
export function toConfigJson(base: Raw, params: ProductParams): Raw {
  const w0: Raw = (base.windows as Raw[] | undefined)?.[0] ?? {};
  const common = {
    minCapitalKz: String(params.capitalMin),
    maxCapitalKz: String(params.capitalMax),
    defaultSubsidyPct: String(params.subsidyPct),
    maxRatePct: String(params.maxRatePct),
    subscriptionStartMonthDay: params.subscriptionOpen,
    subscriptionEndMonthDay: params.subscriptionClose,
    settlementModel: params.settlementModel ?? base.settlementModel,
    inametParams: params.inamet ?? base.inametParams,
    earlyPayout: { ...(base.earlyPayout ?? {}), enabled: params.earlyPayout ?? base.earlyPayout?.enabled ?? false },
  };
  // Anexo A.5: limites em % da normal. T e E ficam com a marca do backend e os mm saem da estação de cada lavra.
  // `pctTiers` vazio no formulário = o Gestor passou para mm; sem o campo, fica como estava na versão de base.
  const pctMode = params.pctTiers !== undefined ? params.pctTiers.length > 0 : Boolean(w0.pctOfNormal);
  if (pctMode) {
    const tiers = params.pctTiers?.length ? params.pctTiers : parseTiers(w0) ?? [];
    return {
      ...base,
      windows: [
        {
          ...w0,
          triggerT: PCT_OF_NORMAL_PLACEHOLDER,
          exitE: PCT_OF_NORMAL_PLACEHOLDER,
          curveMode: "ESCALOES",
          direction: params.direction ?? w0.direction ?? "SECA",
          startMonthDay: params.windowStart,
          endMonthDay: params.windowEnd,
          breakpoints: [],
          pctOfNormal: {
            ...(w0.pctOfNormal ?? {}),
            tiers: tiers.map((t) => ({ limitPct: String(t.limitPct), payoutPct: String(t.payoutPct), severity: t.severity })),
          },
        },
        ...((base.windows as Raw[] | undefined)?.slice(1) ?? []),
      ],
      ...common,
    };
  }
  const T = params.triggerMm;
  const E = params.exitMm;
  const n = Math.max(params.curve === "ESCALOES" ? params.curveSteps : 4, 1);
  const breakpoints = [{ severity: "SEM_EVENTO", payoutPct: "0", rainfallMm: T.toFixed(1) }];
  for (let k = 1; k <= n; k++) {
    const rain = k === n ? E : Math.round(T - ((T - E) * k) / n);
    const pct = k === n ? 100 : Math.round(((T - rain) / (T - E)) * 1000) / 10;
    const sev = SEVERITIES[Math.min(SEVERITIES.length - 1, Math.floor(((k - 1) * SEVERITIES.length) / n))];
    breakpoints.push({ severity: k === n ? "MAXIMA" : sev, payoutPct: String(pct), rainfallMm: rain.toFixed(1) });
  }
  const { pctOfNormal: _pct, ...w0mm } = w0;
  return {
    ...base,
    windows: [
      {
        ...w0mm,
        triggerT: T.toFixed(1),
        exitE: E.toFixed(1),
        curveMode: params.curve,
        direction: params.direction ?? w0.direction ?? "SECA",
        startMonthDay: params.windowStart,
        endMonthDay: params.windowEnd,
        breakpoints,
      },
      ...((base.windows as Raw[] | undefined)?.slice(1) ?? []),
    ],
    ...common,
  };
}

/** "v1" ↔ 1 */
export const versionLabel = (v: unknown) => `v${num(v) ?? v}`;
export const versionNumber = (v: string) => Number(String(v).replace(/^v/i, "").split(".")[0]);
