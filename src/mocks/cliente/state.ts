/**
 * Estado em memória do backend fictício do cliente + seed da Dona Ndapandula (decisão 38).
 * TS puro. `createState()` devolve um estado novo; o backend troca-o em `reset()`.
 */
import type {
  ClientNotification,
  Complaint,
  ComplaintReason,
  Farm,
  Farmer,
  IsoDate,
  Kz,
  PolicyStatus,
  PremiumPayment,
  Quote,
  SmsMessage,
} from "../../types";
import { DEMO_CLIENT_PHONE } from "../../lib/cliente-constants";
import { PRODUCT_VERSION, policyId } from "../constants";
import { policies as portfolio } from "../data";

export interface FarmerRec {
  farmer: Farmer;
  /** Guardado só no backend; nunca devolvido (a API devolve `documentMasked`). */
  documentId: string;
}

export interface OtpRec {
  id: string;
  phone: string;
  code: string;
  /** Tempo real (ms). */
  createdAt: number;
  expiresAt: number;
  wrong: number;
  done: boolean;
}

export interface PolicyRec {
  n: number;
  id: string;
  farmerId: string;
  farmId: string;
  quoteId: string | null;
  season: string;
  status: PolicyStatus;
  productVersion: string;
  capital: Kz;
  premium: { total: Kz; farmer: Kz; sponsor: Kz };
  farmerPaid: boolean;
  issuedAt: IsoDate | null;
  acceptance: { at: IsoDate; termsVersion: string };
  /** Referência da carteira para a indemnização (quando a houver). */
  payoutRef: string;
}

export interface ComplaintRec extends Complaint {
  farmerId: string;
  reason: ComplaintReason | null;
  text: string;
}

export interface ClientState {
  seq: { farmer: number; farm: number; quote: number; policy: number; complaint: number; ref: number; payoutRef: number; id: number };
  farmers: FarmerRec[];
  otps: Map<string, OtpRec>;
  /** Último pedido de OTP por telefone (tempo real, ms) para o reenvio após 60 s. */
  lastOtpAt: Map<string, number>;
  /** Telefone bloqueado até (tempo real, ms) depois de 3 códigos errados (RN-01). */
  lockedUntil: Map<string, number>;
  sessions: Map<string, { farmerId: string; lastSeen: number }>;
  farms: (Farm & { farmerId: string })[];
  quotes: (Quote & { farmerId: string })[];
  policies: PolicyRec[];
  premiumPayments: (PremiumPayment & { at: IsoDate })[];
  /** Avisos guardados (apólice emitida, reclamação). Os da época são derivados do relógio. */
  notifications: (ClientNotification & { farmerId: string })[];
  readIds: Set<string>;
  /** SMS guardados (OTP, apólice emitida). Os da época são derivados do relógio. */
  sms: SmsMessage[];
  complaints: ComplaintRec[];
  /**
   * Momento de chegada (ms do relógio da demo) de avisos e SMS guardados, para ordenar a caixa.
   * O seed tem a apólice emitida a 20/10 (data.ts) mas o relógio começa a 15/10: chega "antes" de tudo.
   */
  arrival: Map<string, number>;
  ussdSessions: Map<string, number>;
  /** Último capital simulado no USSD por telefone ("2. Aderir" usa-o). */
  ussdCapital: Map<string, Kz>;
}

/* ---------- Seed: Dona Ndapandula Shikongo (coerente com data.ts) ---------- */

export const SEED_PHONE = DEMO_CLIENT_PHONE;
export const SEED_FARMER_ID = "AG-000001";
export const SEED_FARM_ID = "LV-000001";
export const SEED_POLICY_N = 123;
export const SEED_POLICY_ID = policyId(SEED_POLICY_N);
/** Referência da indemnização no G6 (PG-2019-000123). */
export const SEED_PAYOUT_REF = "P-77812";

/** Primeiro número livre depois da carteira do Gestor (data.ts), para não colidir com apólices existentes. */
const firstFreePolicyN = () => Math.max(...portfolio.map((p) => Number(p.id.slice(-6)))) + 1;

export function createState(): ClientState {
  const seedIssued = portfolio.find((p) => p.id === SEED_POLICY_ID)?.issuedAt ?? "2018-10-20T13:31:00Z";
  const issuedMs = Date.parse(seedIssued);
  const iso = (ms: number) => new Date(ms).toISOString().replace(".000Z", "Z");

  const farmer: Farmer = {
    id: SEED_FARMER_ID,
    name: "Ndapandula Shikongo",
    phone: SEED_PHONE,
    documentMasked: "•••••••••CU000",
    createdAt: iso(issuedMs - 30 * 60_000),
  };
  const farm: Farm & { farmerId: string } = {
    id: SEED_FARM_ID,
    farmerId: SEED_FARMER_ID,
    lat: -17.21,
    lon: 15.09,
    areaHa: 1.5,
    crop: "MASSANGO",
    municipio: "Ombadja",
    pixel: "AGO-CUN-1187",
    createdAt: iso(issuedMs - 20 * 60_000),
  };
  const policy: PolicyRec = {
    n: SEED_POLICY_N,
    id: SEED_POLICY_ID,
    farmerId: SEED_FARMER_ID,
    farmId: SEED_FARM_ID,
    quoteId: null,
    season: "2018/19",
    status: "ACTIVA",
    productVersion: PRODUCT_VERSION,
    capital: 100_000,
    premium: { total: 12_900, farmer: 5_160, sponsor: 7_740 },
    farmerPaid: true,
    issuedAt: seedIssued,
    acceptance: { at: iso(issuedMs - 2 * 60_000), termsVersion: PRODUCT_VERSION },
    payoutRef: SEED_PAYOUT_REF,
  };

  return {
    seq: { farmer: 1, farm: 1, quote: 0, policy: firstFreePolicyN() - 1, complaint: 0, ref: 0, payoutRef: 0, id: 0 },
    farmers: [{ farmer, documentId: "BI004512CU000" }],
    otps: new Map(),
    lastOtpAt: new Map(),
    lockedUntil: new Map(),
    sessions: new Map(),
    farms: [farm],
    quotes: [],
    policies: [policy],
    premiumPayments: [
      { policyId: SEED_POLICY_ID, status: "CONFIRMADO", amount: 5_160, reference: "P-61123", at: seedIssued },
    ],
    notifications: [],
    readIds: new Set(),
    sms: [],
    complaints: [],
    arrival: new Map(),
    ussdSessions: new Map(),
    ussdCapital: new Map(),
  };
}
