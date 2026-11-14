/**
 * Tipos MANUAIS temporários do contrato da API (/api/v1).
 * Fonte: doc 10 (TAREFAS-e-rotas) e telas G1–G9, O1–O2.
 *
 * Quando o OpenAPI v0.1 existir (16/11): gerar src/lib/api/schema.d.ts e
 * trocar cada tipo abaixo por um alias para components["schemas"][...].
 * As telas importam só de "@/types"; não mudam.
 */

/** Kwanzas inteiros (RN-57). Nunca fracções. */
export type Kz = number;
/** Milímetros de chuva, 1 casa decimal. */
export type Mm = number;
/** Data/hora ISO 8601 em UTC (mostrar em hora de Angola). */
export type IsoDate = string;
/** Código de regra de negócio, ex.: "RN-53". */
export type RuleCode = `RN-${string}`;

export type Role = "C" | "G" | "O";

export interface ApiError {
  code: string;
  message: string;
  rule?: RuleCode;
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

/* ---------- Autenticação ---------- */

export interface LoginRequest {
  email: string;
  password: string;
}

export interface Me {
  id: string;
  name: string;
  email: string;
  role: Role;
  /** ex.: "Gestora NOSSA", "Operador" */
  title: string;
}

export interface LoginResponse {
  token: string;
  /** Sessão expira após 30 min sem actividade. */
  expiresAt: IsoDate;
  user: Me;
}

/* ---------- Produto ---------- */

export type ProductVersionStatus = "RASCUNHO" | "PUBLICADA" | "SUBSTITUIDA" | "ARQUIVADA";

export interface ProductParams {
  windowStart: string; // "12-01"
  windowEnd: string; // "03-31"
  primarySource: string;
  confirmationSource: string;
  /** Limiar de activação T (mm) */
  triggerMm: Mm;
  /** Limiar de saída E (mm) */
  exitMm: Mm;
  curve: "LINEAR" | "ESCALOES";
  /** Número de escalões da curva "ESCALOES" (parâmetro da versão; só conta com essa curva). */
  curveSteps: number;
  capitalMin: Kz;
  capitalMax: Kz;
  /** Taxa comercial (%) */
  ratePct: number;
  /** Subsídio do patrocinador (%) */
  subsidyPct: number;
  subscriptionOpen: string;
  subscriptionClose: string;
  /** Taxa máxima (%). Acima de RATE_CAP_PCT o caso vai para o Gestor (RN-60). */
  maxRatePct: number;
}

export interface ProductVersion {
  version: string; // "v0.2"
  status: ProductVersionStatus;
  label: string;
  publishedAt?: IsoDate;
  policyCount: number;
  params: ProductParams;
}

/** Histórico de chuva da janela, por época, no píxel de referência (RN-60). */
export interface Backtest {
  pixelName: string; // "Ondjiva"
  seasonRainMm: Mm[];
}

export interface Product {
  id: string; // "PRD-SECA-MASS"
  name: string;
  versions: ProductVersion[];
  backtest: Backtest;
}

/* ---------- Carteira (apólices) ---------- */

export type PolicyStatus = "ACTIVA" | "PENDENTE_PAGAMENTO" | "EM_ANALISE" | "TERMINADA";
export type Municipio = "Ombadja" | "Cuanhama";

export interface PolicySummary {
  id: string; // "NS-PAR-2018-000123"
  clientName: string;
  municipio: Municipio;
  capital: Kz;
  status: PolicyStatus;
  issuedAt: IsoDate;
  productVersion: string;
}

export interface StatusHistoryEntry {
  status: PolicyStatus;
  at: IsoDate;
  note: string;
  rule?: RuleCode;
}

export interface Policy extends PolicySummary {
  clientPhone: string;
  farm: { areaHa: number; lat: number; lon: number };
  pixel: string; // "AGO-CUN-1187"
  premium: { total: Kz; farmer: Kz; farmerPaid: boolean; sponsor: Kz; sponsorPaid: boolean };
  history: StatusHistoryEntry[];
}

/* ---------- Fontes e observações ---------- */

export type SourceStatus = "EM_DIA" | "ATRASADO" | "INDISPONIVEL" | "A_PEDIR_ACESSO";

export interface DataSource {
  id: string; // "chirps-v3"
  name: string;
  role: "PRINCIPAL" | "CONFIRMACAO" | "REFERENCIA";
  description: string;
  status: SourceStatus;
  lastIngestAt?: IsoDate;
  delayDays?: number;
  validDays?: { valid: number; total: number };
  note: string;
}

export interface Observation {
  date: IsoDate;
  sourceId: string;
  sourceName: string;
  pixel: string;
  mm: Mm;
  version: string;
  batchHash: string;
  valid: boolean;
  rule?: RuleCode;
}

/** Uma época na comparação "Principal vs confirmação" do G7. VALORES ILUSTRATIVOS (decisão 7). */
export interface SourceComparisonPoint {
  season: string; // "2018/19"
  principalMm: Mm;
  confirmationMm: Mm;
  /** As duas fontes dariam decisões diferentes (RN-36). */
  conflict: boolean;
}

/* ---------- Sinistros ---------- */

export type ClaimStatus = "APROVADO" | "EM_ANALISE" | "DADOS_INSUFICIENTES" | "DUPLICADO_REJEITADO" | "SEM_PAGAMENTO";

export interface SourceEvidence {
  sourceId: string;
  sourceName: string;
  role: "PRINCIPAL" | "CONFIRMACAO";
  /** `null` quando a cobertura não chega para calcular (RN-33). */
  rainMm: Mm | null;
  period: string; // "1/12–31/3"
  validDays: { valid: number; total: number };
  version: string;
  hash: string;
  activates: boolean;
  payoutPct: number;
  payout: Kz;
}

export interface TimelineEvent {
  at: IsoDate;
  text: string;
  rules?: RuleCode[];
  /** Evento posterior que não altera o resultado (ex.: duplicado rejeitado). */
  muted?: boolean;
  /** Estado de sinistro mostrado como selo (ícone + palavra) no sítio de `{status}` dentro de `text`. */
  status?: ClaimStatus;
}

export interface ClaimSummary {
  id: string; // "SN-2019-000123"
  policyId: string;
  rainLabel: string; // "195,3 mm" ou "298,0 / 322,4"
  rule: RuleCode;
  amount: Kz | null;
  status: ClaimStatus;
}

export interface Claim extends ClaimSummary {
  productVersion: string;
  replay: boolean;
  pixel: string;
  triggerMm: Mm;
  exitMm: Mm;
  capital: Kz;
  /** Tipo de curva da versão do produto do sinistro (decisão 24, revista). */
  curve: ProductParams["curve"];
  /** Escalões, só com a curva "ESCALOES". */
  curveSteps?: number;
  /**
   * Passos do cálculo já escritos pela API para curvas que não são lineares.
   * Sem eles, o G5 mostra só o valor final e o aviso "cálculo detalhado disponível com a API".
   */
  calculationDetail?: string[];
  /** Ordem de pagamento do sinistro, quando existe (G5 → G6). */
  paymentId?: string;
  evidence: SourceEvidence[];
  checks: { label: string; rule: RuleCode; ok: boolean }[];
  timeline: TimelineEvent[];
}

/* ---------- Pagamentos ---------- */

export type PaymentStatus = "CONFIRMADO" | "ENVIADO" | "PENDENTE" | "FALHADO";

export interface Payment {
  id: string; // "PG-2019-000123"
  claimId: string;
  clientName: string;
  amount: Kz;
  status: PaymentStatus;
  attempts: number;
  maxAttempts: number; // 3 (RN-71)
  reference: string | null;
  failureReason?: string;
}

/* ---------- Painel ---------- */

export interface StatusTotal<S extends string> {
  status: S;
  count: number;
  amount: Kz;
}

export type DashboardAlertKind = "EXCEPCOES" | "FONTE" | "PAGAMENTOS" | "LIMITE_CARTEIRA";

export interface DashboardAlert {
  kind: DashboardAlertKind;
  title: string;
  detail: string;
  rule?: RuleCode;
  href: string;
  /** Só em LIMITE_CARTEIRA: caso que o Gestor confirma no modal (RN-54, decisão 4). */
  caseId?: string;
}

export interface Dashboard {
  season: string;
  productVersion: string;
  activePolicies: { total: number; byMunicipio: Record<Municipio, number> };
  exposedCapital: Kz;
  maxPerEvent: Kz;
  premiums: { total: Kz; farmers: Kz; sponsorReceivable: Kz };
  payouts: { total: Kz; approved: number; lossRatioPct: number };
  /** Limiares da versão publicada do produto, para o gráfico. */
  triggerMm: Mm;
  exitMm: Mm;
  rainSeries: { date: string; measured: Mm | null; normal: Mm }[];
  attention: DashboardAlert[];
  paymentsByStatus: StatusTotal<PaymentStatus>[];
  recentClaims: ClaimSummary[];
}

/* ---------- Auditoria ---------- */

export type AuditEntity = "APOLICE" | "SINISTRO" | "PAGAMENTO" | "PRODUTO" | "DECISAO_OPERADOR";

export interface AuditEntry {
  at: IsoDate;
  actor: string; // "sistema" ou login
  operation: string;
  entity: AuditEntity;
  entityId: string;
  rule?: RuleCode;
  hash: string;
  prevHash: string;
}

export interface AuditVerifyResult {
  ok: boolean;
  checked: number;
  since: IsoDate;
}

/* ---------- Modo demonstração ---------- */

export interface DemoClock {
  simulated: IsoDate;
  real: IsoDate;
}

export type ReplaySeason = "2010/11" | "2018/19" | "2023/24";

export interface ReplayStatus {
  season: ReplaySeason | null;
  decade: number;
  totalDecades: number;
  rainMm: Mm;
}

export type FailureKind = "FONTE_INDISPONIVEL" | "DIAS_EM_FALTA" | "VALOR_INVALIDO" | "CONFLITO";

/* ---------- Operador ---------- */

export type ExceptionReason =
  | "CONFLITO_FONTES"
  | "DADOS_INSUFICIENTES"
  | "FONTE_INDISPONIVEL"
  | "RECLAMACAO"
  | "LIMITE_CARTEIRA";

export interface ExceptionCase {
  id: string;
  reason: ExceptionReason;
  policyLabel: string;
  evidence: string;
  openedAt: IsoDate;
  dueAt: IsoDate;
  /** Limite de carteira é decidido pelo Gestor (RN-54): só leitura no Operador. */
  readOnly: boolean;
  /** Evidência de apoio ("Verificação extra" do O2): não activa pagamentos sozinha. */
  extraCheck?: { text: string; hint: string };
}

/** `GET /ops/exceptions/{id}`: o caso e o sinistro com as evidências por fonte. */
export type ExceptionDetail = ExceptionCase & { claim: Claim };

export type DecisionKind = "APROVAR" | "RECUSAR" | "AGUARDAR";

export interface DecisionRequest {
  decision: DecisionKind;
  /** Obrigatório se APROVAR. */
  sourceId?: string;
  /** Obrigatório se AGUARDAR. */
  waitUntil?: IsoDate;
  /** ≥ 20 caracteres (RN-81). */
  justification: string;
}
