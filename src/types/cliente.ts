/**
 * Contrato do CLIENTE (agricultor), canal USSD e SMS simulados. Tipos MANUAIS até ao OpenAPI v0.1.
 * Fonte: skill protecao-rural-design §6 (C1–C8, USSD) e regras RN do doc 02.
 * Usado pela web (`src/app/(cliente)`, `src/app/ussd`) e pela app Expo (`mobile/`).
 * Regras: dinheiro em Kz inteiros (RN-57); datas ISO em UTC; erros no formato ApiError { code, message, rule }.
 * Este ficheiro não pode importar nada de Next, React, MSW ou DOM (a app Expo também o lê).
 */
import type {
  ApiError,
  IsoDate,
  Kz,
  Mm,
  Municipio,
  Provincia,
  PctTier,
  PolicyStatus,
  ClaimStatus,
  PaymentStatus,
  ProductDirection,
  RuleCode,
  SeverityLevel,
  VerificationReceipt,
} from "./api";

/**
 * Erro da API do cliente: ApiError com campos extra opcionais.
 * `policyId` em APOLICE_DUPLICADA (RN-05); `attemptsLeft` em CODIGO_ERRADO (RN-01);
 * `retryInSec` em REENVIO_CEDO e OTP_BLOQUEADO.
 */
export interface ClientApiError extends ApiError {
  policyId?: string;
  attemptsLeft?: number;
  retryInSec?: number;
}

/* ---------- C1 · Registo e OTP (RN-01) ---------- */

export interface RegisterRequest {
  name: string;
  /** Só os 9 algarismos depois de +244 (ex.: "923456123"). */
  phone: string;
  /** N.º de documento fictício na demonstração. */
  documentId: string;
}

export interface OtpRequest {
  phone: string;
}

export interface OtpRequestResponse {
  /** Pedido guardado para a verificação. Nunca devolve o código. */
  requestId: string;
  expiresAt: IsoDate;
  /** Segundos até poder pedir outro código. */
  resendInSec: number;
  /** Tentativas restantes antes de bloquear (RN-01). */
  attemptsLeft: number;
}

export interface OtpVerifyRequest {
  requestId: string;
  code: string;
}

export interface Farmer {
  id: string;
  name: string;
  phone: string;
  /** Mostrar sempre mascarado (ex.: "•••••••••CU000"). */
  documentMasked: string;
  createdAt: IsoDate;
}

export interface FarmerSession {
  token: string;
  expiresAt: IsoDate;
  farmer: Farmer;
}

/* ---------- C2 · Lavra (RN-02, RN-06) ---------- */

export interface FarmInput {
  lat: number;
  lon: number;
  areaHa: number;
  /** Cultura escolhida pelo agricultor entre as que têm seguro publicado na zona (`GET /farms/crops`, RN-03). */
  crop: string;
  /** Contorno desenhado no mapa (decisão 186): cantos da lavra, 3 ou mais. Sem ele, a lavra é só o ponto. */
  outline?: { lat: number; lon: number }[];
  /** Decisão 202: propriedade da terra (KYC simulado). A API decide; o front só envia e mostra. */
  ownership?: import("../lib/kyc/ownership").Ownership;
}

export interface Farm extends FarmInput {
  /** Decisão 202: estado da verificação da propriedade, quando a API o devolve. */
  kycStatus?: import("../lib/kyc/ownership").KycStatus;
  kycReason?: string;
  id: string;
  municipio: Municipio;
  provincia: Provincia;
  /** Ponto de referência da chuva (backend `pixelId`, ex.: "AO-CSU-CELA-EEAC"). */
  pixel: string;
  /** Nome legível do ponto de medição (ex.: «Cela EEAC»), quando a cobertura o conhece. */
  referencePoint?: string;
  createdAt: IsoDate;
}

/**
 * Zona da cobertura, para desenhar no mapa. `ACTIVA`: há seguro publicado (círculo de 20 km à volta de cada
 * estação de referência do Cuanza Sul, como no backend). `EM_BREVE`: província anunciada sem produto (Icolo e Bengo).
 */
export interface CoverageRegion {
  municipio: Municipio;
  provincia: Provincia;
  status: "ACTIVA" | "EM_BREVE";
  /** Nome do ponto de medição da chuva (estação INAMET), nas zonas activas. */
  referencePoint?: string;
  /** Culturas anunciadas, só nas zonas em breve (nas activas vêm dos produtos publicados). */
  plannedCrops?: string[];
  /** [lat, lon][] */
  polygon: [number, number][];
}

/** Uma cultura com seguro publicado numa província, e os produtos dela (ex.: feijão com duas épocas). */
export interface CropOption {
  /** Valor a guardar na lavra (`declaredCrop`), em minúsculas: «milho», «batata-doce», «feijão». */
  crop: string;
  label: string;
  provincia: Provincia;
  products: { id: string; name: string; windowLabel: string }[];
}

/* ---------- C3 · Simulação (RN-10 a RN-13) ---------- */

export interface ActiveProduct {
  id: string;
  version: string;
  /** Cultura do produto (backend `inametParams.crop`, ex.: «Massango», «Milho e Feijão»). */
  crop: string;
  /** Direcção do risco (backend `windows[].direction`). Os textos invertem-se com ela (SPEC §3.3). */
  direction: ProductDirection;
  /** Opções de capital (cartões de rádio no C3). */
  capitalOptions: Kz[];
  triggerMm: Mm;
  exitMm: Mm;
  curve: "LINEAR" | "ESCALOES";
  curveSteps: number;
  /**
   * Taxa comercial (%). O backend só a calcula em cada simulação (POST /quotes): `null` até lá.
   * Os ecrãs mostram o prémio da simulação, nunca uma taxa adivinhada.
   */
  ratePct: number | null;
  subsidyPct: number;
  windowStart: IsoDate;
  windowEnd: IsoDate;
  subscriptionOpen: IsoDate;
  subscriptionClose: IsoDate;
  primarySource: string;
  confirmationSource: string;
  /** "Em 8 dos últimos 44 anos este seguro teria pago". Com o backend real vem na simulação (só contagens; `seasons` pode vir vazio). */
  history: {
    paidYears: number;
    totalYears: number;
    seasons: { season: string; rainMm: Mm; wouldPay: boolean }[];
  };
  /** Indica valores de demonstração (mostrar "Valores de demonstração"). */
  demo: boolean;
  /** Nome do produto (ex.: «Seguro de Seca · Feijão 2.ª época»). */
  name?: string;
  /** Período medido, nas palavras do produto (ex.: «Milho: sementeira à colheita (1 Nov – 31 Mar)»). */
  windowLabel?: string;
  /**
   * Limites em % da normal (Anexo A.5). Com eles, `triggerMm` e `exitMm` só ficam certos na simulação, que usa a
   * normal da estação da lavra; antes disso valem 0 e o ecrã mostra as percentagens.
   */
  pctTiers?: PctTier[];
  /** Outros produtos para a mesma lavra e cultura (ex.: feijão de 1.ª e de 2.ª época). */
  alternatives?: { id: string; name: string; windowLabel: string; sellable?: boolean; subscriptionOpen?: boolean }[];
  /** Decisão 200 (RN-04): se a adesão está aberta agora e, se não, quando abre, com a frase da API. */
  subscription?: SubscriptionStatus;
  /**
   * Decisão 198 (R18): com a lavra, a API diz se o produto se vende na estação dela. `false` quando a taxa passaria
   * do máximo; o ecrã não pede cotação e mostra `notSellableReason` (linguagem simples, vem da API).
   */
  sellable?: boolean;
  notSellableReason?: string | null;
}

export interface QuoteRequest {
  farmId: string;
  capital: Kz;
  /** Produto escolhido, quando a cultura tem mais de um (ex.: duas épocas do feijão). */
  productId?: string;
}

/** Decomposição do prémio do Anexo A.3 (backend `premiumBreakdown`), para o «Ver cálculo» e o portal. */
export interface PremiumBreakdown {
  model: string;
  paramsVersion?: string;
  /** Perda esperada (% do capital) e desvio padrão (σ). */
  expectedLossPct: number;
  sigmaPct?: number;
  lambda?: number;
  /** Prémio puro, de risco, comercial e total, em Kz. */
  pure: Kz;
  risk?: Kz;
  commercial?: Kz;
  taxes?: Kz;
  total: Kz;
  commercialRatePct: number;
  maxCommercialRatePct?: number;
  expensesPct?: number;
  seriesYears?: number;
  seriesFilledBySatellite?: boolean;
  sellable?: boolean;
  /** R19: o total ficou no prémio mínimo. */
  minPremiumApplied?: boolean;
}

export interface PayoutRow {
  rainMm: Mm;
  /** Limite em % da normal, quando o produto usa a tabela do Anexo A.5. */
  pctOfNormal?: number;
  /** "310 mm ou mais", "185 mm ou menos" ou só "250 mm". */
  label: string;
  payout: Kz;
  /** Nível com nome simples (RN-14): leve, moderada, severa, máxima. Vem da API (`severityTable`). */
  severity?: SeverityLevel;
}

/**
 * Explicação em duas camadas (RN-89), escrita pelo backend: `summary` é a frase simples para o agricultor;
 * `calculation` é o «Ver cálculo» (valores, regras, fonte e selo dos dados). O front só formata e mostra.
 * `mode`: QUOTE (simulação/apólice), ADVANCE (adiantamento, RN-95), MONITORING, FINAL_SETTLEMENT.
 */
export interface PlainExplanation {
  summary: string;
  calculation: {
    mode: string;
    formula?: string;
    rules: RuleCode[];
    observedMm?: Mm;
    accumulatedMm?: Mm;
    p95RemainingMm?: Mm;
    maxPossibleMm?: Mm;
    triggerMm?: Mm;
    exitMm?: Mm;
    excessTriggerMm?: Mm;
    excessExitMm?: Mm;
    capital?: Kz;
    payoutPct?: number;
    indemnity?: Kz;
    alreadyPaid?: Kz;
    netPayable?: Kz;
    severity?: SeverityLevel;
    /** Nome legível da fonte (ex.: «Fonte combinada nacional»). */
    source?: string;
    datasetHash?: string;
  };
}

/** Decisão 200 (RN-04): período de adesão, calculado pela API com o relógio dela (pode estar simulado, G9). */
export interface SubscriptionStatus {
  open: boolean;
  opensAt: IsoDate;
  closesAt: IsoDate;
  /** Frase simples para o agricultor, vinda da API. */
  message: string;
}

export interface Quote {
  /** Decisão 200: a simulação funciona com a adesão fechada; o botão de aderir não. */
  subscription?: SubscriptionStatus;
  id: string;
  farmId: string;
  productVersion: string;
  capital: Kz;
  premium: { total: Kz; farmer: Kz; sponsor: Kz; sponsorName: string };
  triggerMm: Mm;
  exitMm: Mm;
  table: PayoutRow[];
  history: ActiveProduct["history"];
  /** Válida 7 dias e nunca depois do fim da janela de subscrição (RN-13). */
  validUntil: IsoDate;
  createdAt: IsoDate;
  /** Duas camadas da API (RN-89). Sem ela, o C3 mostra só os textos por direcção. */
  explanation?: PlainExplanation;
  /** Chuva normal da janela na estação de referência (mm) e o nome da estação (Anexo A.5). */
  normalMm?: Mm;
  referencePoint?: string;
  /** Decomposição do prémio (Anexo A.3), quando a API a devolve. */
  breakdown?: PremiumBreakdown;
}

/* ---------- C4 · Adesão e pagamento do prémio (RN-20 a RN-25) ---------- */

export interface Terms {
  version: string;
  /** Secções em linguagem simples: o que paga, quando, como se mede, quando não paga, risco de base. */
  sections: { id: string; title: string; body: string }[];
}

export interface AcceptQuoteRequest {
  termsVersion: string;
  /** RN-20: o agricultor marcou que o pagamento segue a chuva da estação da zona, não a perda na lavra (risco de base). */
  basisRiskAccepted?: boolean;
}

export interface PremiumPaymentRequest {
  method: "UNITEL_MONEY";
  /** Carteira móvel a debitar (9 algarismos). */
  walletPhone: string;
}

export interface PremiumPayment {
  policyId: string;
  status: "CONFIRMADO" | "FALHADO" | "PENDENTE";
  amount: Kz;
  reference: string | null;
  failureReason?: string;
}

/* ---------- C5 · Apólice ---------- */

export interface ClientPolicy {
  id: string; // "NS-PAR-2018-000123"
  status: PolicyStatus;
  productVersion: string;
  /** Cultura e direcção do produto congelado na apólice (RN-23): os textos dependem delas. */
  crop: string;
  direction: ProductDirection;
  capital: Kz;
  premium: {
    total: Kz;
    farmer: Kz;
    farmerPaid: boolean;
    sponsor: Kz;
    sponsorPaid: boolean;
  };
  farm: Farm;
  windowStart: IsoDate;
  windowEnd: IsoDate;
  triggerMm: Mm;
  exitMm: Mm;
  /** Curva e escalões do produto congelado (para a tabela do certificado). Sem eles, linear com 4 níveis. */
  curve?: ActiveProduct["curve"];
  curveSteps?: number;
  /** Referência de emissão do backend (`externalIssuanceRef`), impressa no certificado. */
  issuanceRef?: string;
  /** Limites em % da normal e a normal da estação de referência (Anexo A.5), quando o produto os usa. */
  pctTiers?: PctTier[];
  normalMm?: Mm;
  primarySource: string;
  confirmationSource: string;
  issuedAt: IsoDate | null;
  /** Aceitação registada: quem, quando, que versão do texto (RN-20). */
  acceptance: { at: IsoDate; termsVersion: string } | null;
  /** Linha temporal: apólice → monitorização → avaliação → pagamento. */
  timeline: {
    step: "APOLICE" | "MONITORIZACAO" | "AVALIACAO" | "PAGAMENTO";
    state: "FEITO" | "ACTUAL" | "POR_FAZER";
    at?: IsoDate;
    label: string;
  }[];
}

/* ---------- C6 · Chuva (indicador, RN-30 a RN-37) ---------- */

export interface RainDekad {
  /** Início da década (dias 1–10, 11–20, 21–fim). */
  start: IsoDate;
  label: string; // "1.ª Dez"
  rainMm: Mm | null;
  normalMm: Mm;
}

export interface RainIndex {
  policyId: string;
  accumulatedMm: Mm;
  normalToDateMm: Mm;
  triggerMm: Mm;
  exitMm: Mm;
  dekads: RainDekad[];
  source: string;
  confirmationSource: string;
  updatedAt: IsoDate;
  /** ANTES_DA_EPOCA | DURANTE | AVALIADA. Durante a época nunca dizer "vai receber". */
  phase: "ANTES_DA_EPOCA" | "DURANTE" | "AVALIADA";
  /** Dados em confirmação (conflito de fontes ou atraso). */
  pendingConfirmation: {
    reason: "CONFLITO_FONTES" | "DADOS_ATRASADOS";
    answerBy: IsoDate;
  } | null;
  simulated: boolean;
}

/* ---------- C7 · Avisos e indemnização ---------- */

export type NotificationKind =
  | "APOLICE_EMITIDA"
  | "MONITORIZACAO"
  | "ALERTA_CHUVA"
  | "RESULTADO"
  | "PAGAMENTO"
  | "DADOS_EM_CONFIRMACAO"
  | "RECLAMACAO";

export interface ClientNotification {
  id: string;
  kind: NotificationKind;
  /** Título do cartão no C7 (ex.: "Resultado da época"). */
  title: string;
  text: string;
  at: IsoDate;
  read: boolean;
  policyId?: string;
}

export interface ClientClaim {
  id: string;
  policyId: string;
  /**
   * Fase da liquidação (backend `settlementPhase`). `ADVANCE` = adiantamento garantido a meio da época (RN-95):
   * só quando, mesmo com muita chuva até ao fim, já não se chega ao limite. Sem o campo, trata-se como final.
   */
  phase?: "ADVANCE" | "FINAL_SETTLEMENT";
  /** Na liquidação final: adiantamentos já pagos (o `amount` é só o restante). */
  alreadyPaidAdvance?: Kz;
  status: ClaimStatus;
  rainMm: Mm | null;
  amount: Kz | null;
  rule: RuleCode;
  payment: {
    id: string;
    status: PaymentStatus;
    reference: string | null;
    at: IsoDate | null;
  } | null;
  /** Duas camadas da API para este pagamento (RN-89). */
  explanation?: PlainExplanation;
  /** Recibo verificável do pagamento (RN-96), para o agricultor descarregar ou verificar em /verificar. */
  receipt?: VerificationReceipt;
}

/* ---------- C8 · Reclamação (RN-84) ---------- */

export type ComplaintReason = "PERDI_COLHEITA" | "RECEBI_MENOS" | "OUTRO";

export interface ComplaintRequest {
  policyId: string;
  /** Opção "O que aconteceu?" do C8. */
  reason?: ComplaintReason;
  text: string;
}

export interface Complaint {
  id: string;
  policyId: string;
  status: "EM_ANALISE" | "RESPONDIDA";
  createdAt: IsoDate;
  answerBy: IsoDate;
}

/* ---------- Canal USSD e SMS simulados ---------- */

/** Convenção dos agregadores USSD: `text` acumula as escolhas separadas por "*". */
export interface UssdRequest {
  sessionId: string;
  phoneNumber: string;
  serviceCode: string; // "*123#" (ilustrativo)
  text: string;
}

/** Resposta em texto: começa por "CON " (continua) ou "END " (termina). ≤ 160 caracteres, sem acentos. */
export type UssdResponse = string;

export interface SmsMessage {
  id: string;
  to: string;
  text: string;
  at: IsoDate;
  /** Sempre true: SMS simulado (RN-37). */
  simulated: true;
}

/* ---------- Relógio da demonstração do cliente (só mock) ---------- */

export type ClientDemoPhase = "ADESAO" | "EPOCA" | "RESULTADO";

export interface ClientDemoClock {
  phase: ClientDemoPhase;
  now: IsoDate;
}

/** POST /demo/client-clock: muda de fase (data fixa da fase) ou fixa uma data (a fase deriva dela). */
export interface ClientDemoClockRequest {
  phase?: ClientDemoPhase;
  date?: IsoDate;
}

/** POST /notifications/read: sem `ids` marca todas como lidas. */
export interface NotificationsReadRequest {
  ids?: string[];
}

/* ---------- Perfil e novidades (decisão 138) ---------- */

/** Corrigir o nome (PATCH /me). O backend guarda o antigo e o novo na auditoria. */
export interface UpdateProfileRequest {
  name: string;
}

/**
 * Chaves das imagens que a app e a web já trazem (sem uploads): as duas fotografias da landing e os
 * ícones próprios da app. Tem de coincidir com `ANNOUNCEMENT_IMAGE_KEYS` do backend.
 */
export const ANNOUNCEMENT_IMAGE_KEYS = [
  "campo",
  "agricultora",
  "chuva",
  "lavras",
  "pagamentos",
  "apolice",
  "avisos",
  "ussd",
  "conversa",
  "simular",
] as const;
export type AnnouncementImageKey = (typeof ANNOUNCEMENT_IMAGE_KEYS)[number];

/** Novidade do carrossel do Início, escrita pelo Gestor (GET /announcements). */
export interface Announcement {
  id: string;
  title: string;
  body: string;
  tag: string;
  imageKey: AnnouncementImageKey | null;
  link: { label: string; url: string } | null;
}

/** Vista do Gestor (G11), com as datas e o estado. */
export interface AdminAnnouncement extends Announcement {
  isActive: boolean;
  startsAt: IsoDate | null;
  endsAt: IsoDate | null;
  sortOrder: number;
  updatedAt: IsoDate;
}

export interface AnnouncementInput {
  title: string;
  body: string;
  tag?: string;
  imageKey?: AnnouncementImageKey | null;
  linkLabel?: string | null;
  linkUrl?: string | null;
  isActive?: boolean;
  startsAt?: IsoDate | null;
  endsAt?: IsoDate | null;
  sortOrder?: number;
}
