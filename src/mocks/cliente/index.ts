/**
 * Backend fictício do cliente (decisão 39). TS puro, partilhado pela web (MSW) e pela app Expo.
 * Uso: `clientBackend.createQuote(token, body)` → `{ status, body }`.
 * Testes: `createClientBackend({ now })` para um backend isolado com relógio falso.
 */
import { createClientBackend } from "./backend";

export { createClientBackend, type ClientBackend, type ClientBackendOptions } from "./backend";
export * as rules from "./backend";
export { CLIENT_PHASE_DATES, DEFAULT_CLIENT_PHASE, phaseFor, seasonDates } from "./clock";
export { COVERAGE_REGIONS, municipioAt, pixelAt, pointInPolygon } from "./regions";
export { DEKADS, MEASURED_BY_DEKAD, NORMAL_BY_DEKAD, accumulatedAt, rainIndexAt, seasonTotalMm } from "./rain";
export { SEED_FARMER_ID, SEED_FARM_ID, SEED_PAYOUT_REF, SEED_PHONE, SEED_POLICY_ID } from "./state";
export { USSD_MAX_CHARS, USSD_SERVICE_CODE, USSD_SESSION_MS, USSD_TEXT } from "./ussd";
export { texts as noticeTexts, smsTexts } from "./notices";
export { toAscii, kzAscii, normalizePhone, type BackendResult } from "./util";

/** Instância única usada pela fachada MSW (web) e pelo transporte de mock da app. */
export const clientBackend = createClientBackend();
