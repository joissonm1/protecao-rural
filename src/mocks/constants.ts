/**
 * Época única do seed de demonstração (decisão 1, docs/decisoes.md).
 * Todas as telas usam estes valores. Mudar a época só aqui.
 */
export const SEASON = "2018/19" as const;
export const SEASON_LABEL = `Campanha ${SEASON} (repetição)`;

/** Relógio simulado mostrado na DemoBand. */
export const DEMO_DATE = "2019-04-02T09:30:00Z";
/** Data real (G9 "real: 27/11/2026"). */
export const REAL_DATE = "2026-11-27T09:30:00Z";

export const POLICY_PREFIX = "NS-PAR-2018-";
export const CLAIM_PREFIX = "SN-2019-";
export const PAYMENT_PREFIX = "PG-2019-";

export const policyId = (n: number) => `${POLICY_PREFIX}${String(n).padStart(6, "0")}`;
export const claimId = (n: number) => `${CLAIM_PREFIX}${String(n).padStart(6, "0")}`;
export const paymentId = (n: number) => `${PAYMENT_PREFIX}${String(n).padStart(6, "0")}`;

export const PRODUCT_VERSION = "v0.2";
export const TRIGGER_MM = 310;
export const EXIT_MM = 185;

export const PRODUCT_ID = "PRD-SECA-MASS";
/** Taxa máxima que o Gestor pode fixar (%). Acima, o caso vai para o Gestor (G3, RN-60). */
export const RATE_CAP_PCT = 20;
