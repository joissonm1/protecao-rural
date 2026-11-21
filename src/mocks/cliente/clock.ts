/**
 * Relógio da demonstração do CLIENTE (decisão 38). Separado do relógio do G9.
 * Três fases com data fixa, derivadas de SEASON_START_YEAR; o tempo corre a partir da data da fase
 * (data da fase + tempo real decorrido desde que foi fixada).
 */
import type { ClientDemoClock, ClientDemoPhase, IsoDate } from "../../types";
import { SEASON_START_YEAR } from "../constants";
import { product } from "../data";

const Y = SEASON_START_YEAR;

export const CLIENT_PHASE_DATES: Record<ClientDemoPhase, IsoDate> = {
  ADESAO: `${Y}-10-15T09:30:00Z`,
  EPOCA: `${Y + 1}-02-10T09:30:00Z`,
  RESULTADO: `${Y + 1}-04-02T09:30:00Z`,
};

export const DEFAULT_CLIENT_PHASE: ClientDemoPhase = "ADESAO";

const HOUR_MS = 3_600_000;
/** Hora de Angola = UTC+1 (sem horário de verão). */
const ANGOLA_OFFSET_MS = HOUR_MS;

/** Início do dia "MM-DD" em hora de Angola, em ms UTC. */
function dayStart(year: number, md: string): number {
  const [m, d] = md.split("-").map(Number);
  return Date.UTC(year, m - 1, d) - ANGOLA_OFFSET_MS;
}
/** Último segundo do dia "MM-DD" em hora de Angola. */
const dayEnd = (year: number, md: string) => dayStart(year, md) + 86_400_000 - 1000;
const iso = (ms: number) => new Date(ms).toISOString().replace(".000Z", "Z");

/** Direcção do risco do produto do mock do cliente (só o produto A, seca). A API devolve-a do produto. */
export const MOCK_DIRECTION = "SECA" as const;

const MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
/** "12-01" e "03-31" → "Dez-Mar" (USSD e SMS, sem acentos). */
export const windowMonthsLabel = () => {
  const p = publishedParams();
  return `${MONTHS[Number(p.windowStart.slice(0, 2)) - 1]}-${MONTHS[Number(p.windowEnd.slice(0, 2)) - 1]}`;
};
/** "03-31" → "31/3"; "12-01" → "1/12". */
export const mdShort = (md: string) => `${Number(md.slice(3, 5))}/${Number(md.slice(0, 2))}`;

/** Parâmetros da versão publicada (v0.2) do produto. */
export const publishedParams = () => (product.versions.find((v) => v.status === "PUBLICADA") ?? product.versions[0]).params;

/** Datas da campanha da demonstração (ISO UTC), a partir dos "MM-DD" do produto. */
export function seasonDates() {
  const p = publishedParams();
  const startMonth = Number(p.windowStart.slice(0, 2));
  const endYear = Number(p.windowEnd.slice(0, 2)) < startMonth ? Y + 1 : Y;
  const windowEnd = dayEnd(endYear, p.windowEnd);
  return {
    subscriptionOpen: iso(dayStart(Y, p.subscriptionOpen)),
    subscriptionClose: iso(dayEnd(Y, p.subscriptionClose)),
    windowStart: iso(dayStart(Y, p.windowStart)),
    windowEnd: iso(windowEnd),
    /** Avaliação automática (evaluate_window): 01/04 às 06:00 de Angola, como no G5. */
    evaluationAt: iso(windowEnd + 1000 + 6 * HOUR_MS),
    /** Ordem de pagamento e SMS do resultado (G5: 05:01 UTC). */
    resultNoticeAt: iso(windowEnd + 1000 + 6 * HOUR_MS + 60_000),
    /** Pagamento da indemnização confirmado pela carteira. */
    payoutConfirmedAt: iso(windowEnd + 1000 + 11 * HOUR_MS + 12 * 60_000),
    /** Início da próxima campanha (C-Estados "A próxima campanha abre a 15/09/…"). */
    nextSubscriptionOpen: iso(dayStart(Y + 1, p.subscriptionOpen)),
  };
}

/** Fase a partir de uma data: antes do início da cobertura = ADESAO; até à avaliação = EPOCA; depois = RESULTADO. */
export function phaseFor(dateMs: number): ClientDemoPhase {
  const d = seasonDates();
  if (dateMs < Date.parse(d.windowStart)) return "ADESAO";
  if (dateMs < Date.parse(d.evaluationAt)) return "EPOCA";
  return "RESULTADO";
}

export interface ClockState {
  /** Data simulada fixada (ms). */
  base: number;
  /** Momento real em que foi fixada (ms). */
  setAt: number;
}

export function createClock(realNow: () => number, phase: ClientDemoPhase = DEFAULT_CLIENT_PHASE) {
  const state: ClockState = { base: Date.parse(CLIENT_PHASE_DATES[phase]), setAt: realNow() };
  const nowMs = () => state.base + (realNow() - state.setAt);
  return {
    nowMs,
    nowIso: () => iso(Math.floor(nowMs() / 1000) * 1000),
    phase: () => phaseFor(nowMs()),
    get: (): ClientDemoClock => ({ phase: phaseFor(nowMs()), now: iso(Math.floor(nowMs() / 1000) * 1000) }),
    setPhase(p: ClientDemoPhase) {
      state.base = Date.parse(CLIENT_PHASE_DATES[p]);
      state.setAt = realNow();
    },
    setDate(date: IsoDate) {
      state.base = Date.parse(date);
      state.setAt = realNow();
    },
  };
}

export type ClientClock = ReturnType<typeof createClock>;
