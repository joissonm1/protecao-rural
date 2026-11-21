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

/** Ano em que a época arranca (2018 em "2018/19"). Serve para escrever as datas da janela. */
export const SEASON_START_YEAR = Number(SEASON.slice(0, 4));
/** Data do relógio para "Ir para 01/04" no G9 (dia seguinte ao fim da janela). */
export const DEMO_EVAL_DATE = `${SEASON_START_YEAR + 1}-04-01T09:30:00Z`;
/** Início do relógio quando se repõe a demonstração (G9 "Fixar data": 01/10/2018). */
export const DEMO_START_DATE = `${SEASON_START_YEAR}-10-01T09:30:00Z`;

/**
 * Tolerância δ do conflito entre fontes, em mm (RN-36, D-023). Calibrada no backtest pela API
 * (taxa de casos para o Operador ≤ 10%); este valor é o exemplo do doc 02 e só vale enquanto a API não o devolver.
 */
export const CONFLICT_DELTA_MM = 25;
/** Cobertura mínima de dias válidos na janela, em % (RN-33). */
export const MIN_COVERAGE_PCT = 90;

/** Chuva acumulada no fim de cada época que o G9 pode repetir (mm). 2023/24 fica perto do limiar T. */
export const REPLAY_SEASON_RAIN = { "2010/11": 724, "2018/19": 195.3, "2023/24": 312.4 } as const;

/** Publicação da versão em vigor do produto (G3 e registo "PRODUTO_PUBLICADO" do G8), dentro da época 2018/19. */
export const PRODUCT_PUBLISHED_AT = `${SEASON_START_YEAR + 1}-03-12T10:02:55Z`;
/** Intervalo por defeito do G8 (design: 01/03/2019–02/04/2019). `AAAA-MM-DD`. */
export const AUDIT_DEFAULT_FROM = `${SEASON_START_YEAR + 1}-03-01`;
export const AUDIT_DEFAULT_TO = `${SEASON_START_YEAR + 1}-04-02`;
