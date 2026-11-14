/**
 * Chuva por década na janela 1/12–31/3 da campanha da demonstração (2018/19).
 * VALORES ILUSTRATIVOS: série escolhida para dar ~142 mm vs normal 168 mm a 10/02 (C5, C6, USSD)
 * e o total REPLAY_SEASON_RAIN["2018/19"] = 195,3 mm a 31/3 (G5).
 */
import type { IsoDate, Mm, RainDekad, RainIndex } from "../../types";
import { REPLAY_SEASON_RAIN, SEASON, SEASON_START_YEAR, TRIGGER_MM, EXIT_MM } from "../constants";
import { phaseFor, publishedParams, seasonDates } from "./clock";

const Y = SEASON_START_YEAR;
const MONTHS = [
  { year: Y, month: 12, label: "Dez" },
  { year: Y + 1, month: 1, label: "Jan" },
  { year: Y + 1, month: 2, label: "Fev" },
  { year: Y + 1, month: 3, label: "Mar" },
];

/** Chuva de cada década (mm). A última fecha o total da época. */
const MEASURED_FIRST: Mm[] = [12, 18, 21, 22, 19, 24, 26, 14, 12, 11.3, 9];
const round1 = (v: number) => Math.round(v * 10) / 10;
const SEASON_TOTAL: Mm = REPLAY_SEASON_RAIN[SEASON as keyof typeof REPLAY_SEASON_RAIN] ?? 195.3;
export const MEASURED_BY_DEKAD: Mm[] = [...MEASURED_FIRST, round1(SEASON_TOTAL - MEASURED_FIRST.reduce((a, b) => a + b, 0))];

/** Normal climatológica por década (ilustrativa): 168 mm até 10/02, 340 mm na janela toda. */
export const NORMAL_BY_DEKAD: Mm[] = [15, 20, 22, 24, 26, 28, 33, 38, 38, 36, 32, 28];

const ORD = ["1.ª", "2.ª", "3.ª"];

/** Início das 12 décadas (dias 1, 11, 21 de cada mês) em hora de Angola. */
export const DEKADS = MONTHS.flatMap(({ year, month, label }) =>
  [1, 11, 21].map((day, k) => ({
    start: new Date(Date.UTC(year, month - 1, day) - 3_600_000).toISOString().replace(".000Z", "Z") as IsoDate,
    label: `${ORD[k]} ${label}`,
  })),
);

/** Total medido na janela inteira (195,3 mm). */
export const seasonTotalMm = (): Mm => round1(MEASURED_BY_DEKAD.reduce((a, b) => a + b, 0));

/**
 * Década conta a partir do seu início (simplificação do mock: a década em curso entra com o valor final).
 */
export function dekadsAt(nowMs: number): RainDekad[] {
  return DEKADS.map((d, i) => ({
    start: d.start,
    label: d.label,
    rainMm: Date.parse(d.start) <= nowMs ? MEASURED_BY_DEKAD[i] : null,
    normalMm: NORMAL_BY_DEKAD[i],
  }));
}

/** Chuva acumulada e normal até à data (mm). */
export function accumulatedAt(nowMs: number): { accumulatedMm: Mm; normalToDateMm: Mm } {
  const ds = dekadsAt(nowMs).filter((d) => d.rainMm !== null);
  return {
    accumulatedMm: round1(ds.reduce((a, d) => a + (d.rainMm ?? 0), 0)),
    normalToDateMm: round1(ds.reduce((a, d) => a + d.normalMm, 0)),
  };
}

/** Indicador da apólice na data do relógio. ANTES_DA_EPOCA na adesão, DURANTE na época, AVALIADA no resultado. */
export function rainIndexAt(policyId: string, nowMs: number, triggerMm: Mm = TRIGGER_MM, exitMm: Mm = EXIT_MM): RainIndex {
  const phase = phaseFor(nowMs);
  const p = publishedParams();
  const dates = seasonDates();
  const dekads = dekadsAt(nowMs);
  const { accumulatedMm, normalToDateMm } = accumulatedAt(nowMs);
  // Última actualização: 06:00 (Angola) do dia do relógio durante a época; fim da janela depois.
  const updatedAt =
    phase === "ADESAO"
      ? dates.subscriptionOpen
      : phase === "RESULTADO"
        ? dates.evaluationAt
        : new Date(Math.floor((nowMs + 3_600_000) / 86_400_000) * 86_400_000 + 5 * 3_600_000).toISOString().replace(".000Z", "Z");
  return {
    policyId,
    accumulatedMm,
    normalToDateMm,
    triggerMm,
    exitMm,
    dekads,
    source: p.primarySource,
    confirmationSource: p.confirmationSource,
    updatedAt,
    phase: phase === "ADESAO" ? "ANTES_DA_EPOCA" : phase === "EPOCA" ? "DURANTE" : "AVALIADA",
    pendingConfirmation: null,
    simulated: true,
  };
}
