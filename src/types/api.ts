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
  /** Direcção do risco (backend `windows[].direction`). Seca: E < T; excesso: E > T. Sem o campo, SECA. */
  direction?: ProductDirection;
  /** Os 8 parâmetros do INAMET e a zona climática (backend `inametParams`, RN-86). */
  inamet?: InametParams;
  /** Modelo de liquidação (backend `settlementModel`). No piloto só `PARAMETRIC_AUTOMATIC`. */
  settlementModel?: "PARAMETRIC_AUTOMATIC" | "HYBRID_REMOTE_SENSING" | "TRADITIONAL_INDEMNITY";
  /** Pagamento antecipado garantido ligado (RN-95, backend `earlyPayout.enabled`). */
  earlyPayout?: boolean;
  /**
   * Limites em % da normal (Anexo A.5, backend `windows[].pctOfNormal.tiers`). Quando existem, T e E não são
   * números fixos: o backend converte-os em mm com a normal da estação de referência de cada lavra.
   */
  pctTiers?: PctTier[];
}

/** Escalão em % da normal (Anexo A.5): seca «chuva abaixo de 75% da normal → 25% do capital». */
export interface PctTier {
  limitPct: number;
  payoutPct: number;
  severity: SeverityLevel;
}

/** Os 8 parâmetros oficiais do INAMET (slide 4 do workshop de 14/11) + zona climática R1–R7. */
export interface InametParams {
  regionName: string;
  climateZoneCode: "R1" | "R2" | "R3" | "R4" | "R5" | "R6" | "R7";
  crop: string;
  agriculturalCalendar: string;
  cycleDurationDays: number;
  phenologicalPhases: string[];
  climateRisk: string;
  relevantIndex: string;
  mostSensitivePhase: string;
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

/**
 * Estados da apólice do backend (`PENDENTE_PAGAMENTO`, `ACTIVA`, `ENCERRADA`, `CANCELADA`).
 * `EM_ANALISE` é só do mock antigo do portal (no backend o «em análise» é do sinistro): a retirar ao ligar à API.
 */
export type PolicyStatus = "ACTIVA" | "PENDENTE_PAGAMENTO" | "EM_ANALISE" | "ENCERRADA" | "CANCELADA";
/**
 * Município e província da lavra, tal como o backend os guarda (decisão 174: Cuanza Sul com produto publicado,
 * Icolo e Bengo em preparação). Texto livre: a lista de municípios cobertos vem da cobertura, não do tipo.
 */
export type Municipio = string;
export type Provincia = string;

export interface PolicySummary {
  id: string; // "NS-PAR-2018-000123"
  clientName: string;
  municipio: Municipio;
  capital: Kz;
  status: PolicyStatus;
  issuedAt: IsoDate;
  productVersion: string;
  /** Decisão 200: produto (código e nome curto) e província, para a tabela e os filtros do G4. */
  productCode?: string;
  productName?: string;
  province?: string;
}

/** Decisão 200: `GET /admin/policies/summary`, contagens para os separadores e filtros do G4 (o estado não filtra). */
export interface PortfolioSummary {
  total: number;
  totalCapital: Kz;
  byStatus: Partial<Record<PolicyStatus, number>>;
  byProduct: { code: string; name: string; count: number }[];
  byProvince: { province: string; count: number }[];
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
  /** Decisão 197: o que a estação vizinha teria decidido nesta janela (null sem vizinha). */
  neighbour?: { station: string; rainMm: Mm | null; payoutPct: number | null; quadrant: Quadrant | null };
  productVersion: string;
  /** Época da apólice do sinistro ("2018/19"). */
  season?: string;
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
  /** Camada 1 (frase simples). Sem ela, o G5 escreve-a a partir das evidências. */
  summary?: string;
  /** Tolerância δ do conflito em mm (RN-36), calibrada pela API. */
  conflictDeltaMm?: Mm;
  /** Fase da liquidação (backend `settlementPhase`): adiantamento garantido (RN-95) ou final. */
  settlementPhase?: "ADVANCE" | "FINAL_SETTLEMENT" | "MANUAL_CLAIM";
  /** Adiantamentos já pagos e valor líquido desta liquidação. */
  alreadyPaidAdvanceKz?: Kz;
  /** Hash SHA-256 do recibo verificável (RN-96). */
  receiptHash?: string;
  /** Recibo completo, tal como o backend o emitiu (para descarregar e verificar em /verificar). */
  receipt?: VerificationReceipt;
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

export type DashboardAlertKind = "EXCEPCOES" | "FONTE" | "PAGAMENTOS" | "LIMITE_CARTEIRA" | "SEGUNDA_OPINIAO";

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
  /** Camada 1 da linguagem simples (decisão A8): uma frase para quem não é técnico. */
  headline?: string;
  season: string;
  productVersion: string;
  activePolicies: { total: number; byMunicipio: Record<Municipio, number> };
  exposedCapital: Kz;
  maxPerEvent: Kz;
  premiums: { total: Kz; farmers: Kz; sponsorReceivable: Kz };
  payouts: { total: Kz; approved: number; lossRatioPct: number };
  /** Limiares da versão publicada do produto, para o gráfico. */
  /** Escalões em % da normal da versão publicada (Anexo A.5, decisão 174): aí T e E dependem da estação de cada lavra. */
  pctTiers?: PctTier[];
  triggerMm: Mm;
  exitMm: Mm;
  rainSeries: { date: string; measured: Mm | null; normal: Mm }[];
  attention: DashboardAlert[];
  paymentsByStatus: StatusTotal<PaymentStatus>[];
  recentClaims: ClaimSummary[];
  /** Campanha em vista: REPLAY enquanto o relógio de demonstração estiver activo (decisão 154). */
  campaign?: { mode: "PRODUCTION" | "REPLAY"; season?: string };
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

/**
 * Recibo verificável (RN-96): o JSON canónico que o backend grava em cada pagamento do seguro.
 * O front não o altera nem decide nada com ele: mostra-o, deixa descarregá-lo e envia-o tal como está
 * ao verificador público (`POST /public/verify-receipt`), que refaz o hash e a conta.
 */
export type VerificationReceipt = Record<string, unknown>;

/** Resposta do verificador (RN-96). `discrepancyKz`: diferença entre o valor do recibo e o recalculado. */
/**
 * PDF oficial da apólice (certificado emitido pelo backend, com a referência de emissão).
 * O gateway só diz onde está; o ficheiro é descarregado directamente, com o token da sessão.
 */
export interface OfficialPdfLink {
  url: string;
  filename: string;
}

export interface ReceiptCheck {
  /** O selo (SHA-256 do conteúdo) confere: o recibo não foi alterado depois de emitido. */
  hashValid: boolean;
  /** A conta refeita pelo servidor dá o mesmo valor do recibo. */
  mathValid: boolean;
  recomputedIndemnityKz: Kz;
  discrepancyKz: Kz;
}

/** G9 · SMS simulado que o backend «enviou» (o canal é simulado: nada chega ao telemóvel). */
export interface DemoSms {
  id: string;
  /** 9 algarismos, sem +244. */
  phone: string;
  /** Tipo do backend: OTP, POLICY_ISSUED, PAYMENT_CONFIRMED… */
  kind: string;
  text: string;
  /** Só nos SMS de código de acesso. */
  code?: string;
  createdAt: IsoDate;
}

export interface DemoClock {
  simulated: IsoDate;
  real: IsoDate;
}

/** Épocas de demonstração que o backend aceita (`REPLAY_SEASONS`, estação Cela EEAC). */
export type ReplaySeason = "2016/17" | "1999/00" | "2013/14";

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
  | "LIMITE_CARTEIRA"
  /** v0.3 (RN-85): sinalização da IA de apoio. Abre excepção, nunca altera o valor. */
  | "SEGUNDA_OPINIAO"
  /** RN-88 (decisão 197): a estação de referência não paga e a vizinha pagaria (possível perda sem pagamento). */
  | "RISCO_DE_BASE";

/** Evidência de um caso RISCO_DE_BASE: as duas estações, a chuva e o que cada uma pagaria. */
export interface BasisRiskEvidence {
  referenceStation: string;
  referenceMm: Mm | null;
  referencePct: number | null;
  neighbourStation: string;
  neighbourDistanceKm: number | null;
  neighbourMm: Mm | null;
  neighbourPct: number | null;
  season: string | null;
}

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
  /** Só em RISCO_DE_BASE. */
  basisRisk?: BasisRiskEvidence;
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
  /** Resposta ao agricultor, em linguagem simples (RN-83, RN-89). Obrigatória em RECLAMACAO e RISCO_DE_BASE, excepto AGUARDAR. */
  clientReply?: string;
}

/* ---------- v0.3 (19/11): segunda opinião, quadrantes, carteira em stress, fontes, campo e produtos ---------- */

/** Níveis de severidade com nome simples (RN-14), com os nomes do motor do backend (`SeverityLabel`). Derivados da curva; o pagamento continua a sair dela (RN-56). */
export type SeverityLevel = "SEM_EVENTO" | "LEVE" | "MODERADA" | "SEVERA" | "MAXIMA";

export type IndicatorKey = "SPI3" | "CDD" | "P30" | "NDVI";

/** `GET /admin/indicators`: indicador de evidência. Nunca é gatilho (RN-35). */
export interface EvidenceIndicator {
  key: IndicatorKey;
  label: string;
  value: string;
  normal: string;
  /** Este indicador está em stress face ao normal da zona. */
  stress: boolean;
  hint: string;
}

/** `GET /admin/second-opinion/flags`: o que a IA de apoio sinalizou. Explicável; nunca altera o valor (RN-85). */
export interface SecondOpinionFlag {
  claimId: string;
  rule: RuleCode;
  /** Regra "pelo menos k de n indicadores em stress". */
  k: number;
  n: number;
  contributing: IndicatorKey[];
  uncertainty: { level: "BAIXA" | "MEDIA" | "ALTA"; text: string };
  /** O que sugere ao Operador, em linguagem simples. */
  suggestion: string;
}

/** Os quatro quadrantes (paga ou não × houve perda ou não). */
export type Quadrant = "PAGA_COM_PERDA" | "PAGA_SEM_PERDA" | "NAO_PAGA_COM_PERDA" | "NAO_PAGA_SEM_PERDA";

export interface QuadrantSeason {
  season: string;
  rainMm: Mm;
  paid: boolean;
  /** Anomalia do NDVI face ao normal (%). Proxy de perda, imperfeito. */
  ndviAnomalyPct: number;
  loss: boolean;
  quadrant: Quadrant;
}

/** Decisão 197: uma época comparada entre a estação de referência e a vizinha. */
export interface QuadrantPairSeason {
  season: string;
  referenceMm: Mm | null;
  neighbourMm: Mm | null;
  referencePct: number;
  neighbourPct: number;
  quadrant: Quadrant;
}

/** Decisão 197: quadrantes de risco de base para um par de estações e uma janela (cultura). */
export interface QuadrantPair {
  id: string;
  province: string;
  /** Cultura ou produtos da janela, em linguagem simples. */
  windowLabel: string;
  direction: "SECA" | "EXCESSO" | "AMBOS";
  reference: string;
  neighbour: string;
  distanceKm: number | null;
  total: number;
  counts: Record<Quadrant, number>;
  agreementPct: number | null;
  missedLossRatePct: number | null;
  seasons: QuadrantPairSeason[];
}

/** `GET /admin/quadrants` (demo 6). */
export interface QuadrantsReport {
  /** Decisão 197: CALCULADO (estação vizinha), SEM_DADOS ou PENDENTE. */
  status?: "CALCULADO" | "SEM_DADOS" | "PENDENTE";
  method?: { label: string; limitation: string };
  pairs?: QuadrantPair[];
  productId: string;
  pixelName: string;
  /** Há perda quando a anomalia do NDVI fica igual ou abaixo deste valor (%). */
  lossThresholdPct: number;
  counts: Record<Quadrant, number>;
  seasons: QuadrantSeason[];
  note: string;
}

export interface StressScenario {
  id: "PIOR_ANO" | "ANO_MEDIO";
  label: string;
  season: string;
  rainMm: Mm;
  payout: Kz;
  /** Pagamentos / prémio total (com subsídio do patrocinador). */
  lossRatioWithSubsidyPct: number;
  /** Pagamentos / só o prémio dos agricultores (sem subsídio). */
  lossRatioWithoutSubsidyPct: number;
  /** Parte dos pagamentos acima da retenção, a passar a resseguro. */
  reinsuranceNeeded: Kz;
}

/** `GET /admin/portfolio/stress` (G10). VALORES ILUSTRATIVOS. */
export interface PortfolioStress {
  productId: string;
  exposedCapital: Kz;
  premiums: { total: Kz; farmers: Kz; sponsor: Kz };
  /** Retenção ilustrativa: pagamentos até este % do prémio total ficam na NOSSA. */
  retentionPct: number;
  scenarios: StressScenario[];
  note: string;
}

export type SourceTier = "ANCORA" | "COMBINADA" | "CONFIRMACAO" | "EVIDENCIA";

export interface SourceTierItem {
  tier: SourceTier;
  sourceId: string;
  name: string;
  what: string;
  status: SourceStatus;
  note: string;
}

/** `GET /admin/sources/hierarchy` (G7): estações INAMET → fonte combinada → confirmação independente → evidência. */
export interface SourceHierarchy {
  decision: { decided: boolean; sourceName: string; note: string };
  tiers: SourceTierItem[];
  independenceNote: string;
}

/** `GET /admin/land-use`: área e cultura estimadas pelo GGPEN contra o que o cliente declarou (RN-02, RN-03, RN-06). */
export interface LandUse {
  policyId: string;
  status: "COERENTE" | "DIVERGE" | "SEM_DADOS";
  declaredAreaHa: number;
  estimatedAreaHa: number | null;
  declaredCrop: string;
  estimatedCrop: string | null;
  source: string;
  note: string;
}

/** `GET /admin/farm-profile`: perfil de risco do campo (RN-94). Evidência, não gatilho. */
export interface FarmProfile {
  policyId: string;
  riskLevel: "BAIXO" | "MEDIO" | "ALTO";
  summary: string;
  /** Pico do NDVI de cada época face ao normal (%). */
  vegetation: { season: string; ndviPeakAnomalyPct: number }[];
  /** Épocas em que a chuva da lavra ficou abaixo de T. */
  seasonsBelowTrigger: { below: number; total: number };
  landUse: LandUse;
}

/** Direcção do risco (backend `RiskDirection`). AMBOS = seca e excesso na mesma apólice, com dois pares T/E. */
export type ProductDirection = "SECA" | "EXCESSO" | "AMBOS";

/** `GET /catalog/products`. Uma apólice cobre uma cultura, uma região e uma campanha (RN-09). */
export interface ProductCatalogItem {
  id: string;
  name: string;
  pilot: boolean;
  region: string;
  crop: string;
  direction: ProductDirection;
  windowLabel: string;
  limitsLabel: string;
  note: string;
  /** A zona do produto está na cobertura activa (o agricultor pode aderir). Sem o campo, conta como disponível. */
  available?: boolean;
}

/** `GET/POST /demo/product` (só mock): produto em uso na demonstração (A ou B). */
export interface DemoProduct {
  active: ProductCatalogItem;
  available: ProductCatalogItem[];
}

/* ---------- Previsão: chuva esperada até ao fim da época (RN-85, decisão 175). Só informa: nunca decide pagamentos. ---------- */

export type OutlookStatus = "ANTES_DA_JANELA" | "EM_CURSO" | "JANELA_TERMINADA";

export interface OutlookMonth {
  /** «2027-02». */
  month: string;
  expectedMm: Mm;
  daysRemaining: number;
}

/** Modelo de chuva esperada (para o «Ver cálculo» e o portal). */
export interface OutlookSource {
  model: string;
  author?: string;
  station?: string;
  limitation?: string;
  fileSha256?: string;
  generatedAt?: IsoDate;
}

/** `GET /policies/{id}/rain-outlook` (cliente dono, Gestor, Operador). */
export interface RainOutlook {
  /** Relógio da API: SIMULADO na demonstração. */
  clock: "REAL" | "SIMULADO";
  asOfDate: string;
  /** Frase simples da API, já com números formatados. */
  summary: string;
  disclaimer: string;
  status: OutlookStatus;
  observedMm: Mm;
  expectedRemainingMm: Mm;
  projectedMm: Mm;
  normalMm: Mm;
  triggerMm: Mm;
  projectedIndexPct: number;
  projectedPayoutPct: number;
  projectedSeverity?: SeverityLevel | "SEM_EVENTO";
  projectedKz: Kz;
  rainStillNeededMm?: Mm;
  windowFrom: string;
  windowTo: string;
  months: OutlookMonth[];
  formula?: string;
  source: OutlookSource;
}

/** `GET /admin/portfolio/rain-outlook` (só Gestor). */
export interface PortfolioOutlook {
  clock: "REAL" | "SIMULADO";
  asOfDate: string;
  summary: string;
  disclaimer: string;
  totals: { activePolicies: number; projectedPolicies: number; capitalKz: Kz; reserveKz: Kz; reservePctOfCapital: number };
  byTier: { payoutPct: number; policies: number; projectedKz: Kz }[];
  byStation: { station: string; policies: number; capitalKz: Kz; projectedKz: Kz }[];
  alerts: {
    policyId: string;
    productCode: string;
    station?: string;
    capitalKz: Kz;
    projectedIndexPct: number;
    projectedPayoutPct: number;
    projectedKz: Kz;
    status: OutlookStatus;
  }[];
  skipped: number;
  source: OutlookSource;
}

/** `GET /admin/sources/rain-outlook` (Gestor, Operador). */
export interface SourcesOutlook {
  source: OutlookSource & { comparedWith?: string };
  stations: { pixelId: string; station: string; agreement: { productCode: string; pct: number }[]; monthlyExpectedMm: Record<string, Mm> }[];
  excluded: { station: string; peakMonth?: string; reason: string }[];
}

/** Estado da última corrida de uma tarefa automática do backend (decisão 180). */
export type JobStatus = "OK" | "FALHOU" | "SEM_DADOS" | "NUNCA";

/** Tarefa automática (recolha da chuva, avaliação, pagamentos, previsão…), de `GET /admin/jobs`. */
export interface AutomationJob {
  code: string;
  label: string;
  description?: string;
  schedule: string;
  lastRunAt?: IsoDate;
  lastStatus: JobStatus;
  lastMessage?: string;
  nextRunAt?: IsoDate;
}

/** Província com série de estações (G2, decisão 193). Os valores vêm da API, nunca do bundle (licença INAMET). */
export type PrecipitationProvince = "cuanza-sul" | "icolo-e-bengo";
export type StationAnnualRow = { Year: number; [station: string]: number | null };
export type StationMonthlyRow = { Month: number; [station: string]: number | null };
/** GET /admin/stations/precipitation (só Gestor): chuva anual acumulada e média mensal por estação. */
export interface StationPrecipitation {
  province: PrecipitationProvince;
  stations: string[];
  annual: StationAnnualRow[];
  monthly: StationMonthlyRow[];
  source: string;
}
