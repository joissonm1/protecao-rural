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
import { DEMO_ACCOUNTS, DEMO_CLIENT_PHONE } from "../../lib/cliente-constants";
import { PRODUCT_VERSION, policyId } from "../constants";
import { policies as portfolio, product } from "../data";
import { municipioAt, pixelAt } from "./regions";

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

/** Prémio em Kz inteiros com a mesma fórmula do backend (RN-57): taxa e subsídio do produto publicado. */
function seedPremium(capital: Kz) {
  const p = (product.versions.find((v) => v.status === "PUBLICADA") ?? product.versions[0]).params;
  const total = Math.floor((capital * Math.round(p.ratePct * 100)) / 10_000);
  const sponsor = Math.floor((total * Math.round(p.subsidyPct * 100)) / 10_000);
  return { total, sponsor, farmer: total - sponsor };
}

/**
 * Contas extra da demonstração (decisão 97), uma por parte do percurso. Telefones em DEMO_ACCOUNTS.
 * Lavras dentro de Ombadja/Cuanhama (municipioAt confirma no teste). Apólices pagas antes do início do relógio.
 */
type SeedFarm = { lat: number; lon: number; areaHa: number; policy?: { capital: Kz; paid: boolean; at: IsoDate } };
const EXTRA_SEED: { phone: string; name: string; doc: string; createdAt: IsoDate; farms: SeedFarm[] }[] = [
  // Lavra registada, sem apólice: entra no Início → Simular → pagar.
  { phone: DEMO_ACCOUNTS[1].phone, name: "Tchiwana Hamutenya", doc: "BI007731CU041", createdAt: "2018-10-11T09:12:00Z", farms: [{ lat: -17.05, lon: 15.7, areaHa: 2 }] },
  // Conta sem lavra: depois do código vai para a lavra (C2, mapa).
  { phone: DEMO_ACCOUNTS[2].phone, name: "Kalunga Nangolo", doc: "BI009904CU017", createdAt: "2018-10-13T15:40:00Z", farms: [] },
  // Aceitou as condições mas o pagamento falhou: apólice PENDENTE_PAGAMENTO.
  {
    phone: DEMO_ACCOUNTS[3].phone,
    name: "Ndeshi Amupolo",
    doc: "BI006218CU033",
    createdAt: "2018-10-12T08:05:00Z",
    farms: [{ lat: -16.8, lon: 15.0, areaHa: 1, policy: { capital: 50_000, paid: false, at: "2018-10-14T10:02:00Z" } }],
  },
  // Duas apólices pagas (pagamentos e resultado em dobro) e uma lavra ainda sem seguro.
  {
    phone: DEMO_ACCOUNTS[4].phone,
    name: "Shipanga Iipumbu",
    doc: "BI003357CU028",
    createdAt: "2018-10-08T11:20:00Z",
    farms: [
      { lat: -16.95, lon: 15.1, areaHa: 2.5, policy: { capital: 100_000, paid: true, at: "2018-10-09T09:47:00Z" } },
      { lat: -17.1, lon: 15.55, areaHa: 1, policy: { capital: 75_000, paid: true, at: "2018-10-10T14:15:00Z" } },
      { lat: -17.15, lon: 15.8, areaHa: 0.8 },
    ],
  },
];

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
    provincia: "Cunene",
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

  const farmers: FarmerRec[] = [{ farmer, documentId: "BI004512CU000" }];
  const farms: (Farm & { farmerId: string })[] = [farm];
  const policies: PolicyRec[] = [policy];
  const premiumPayments: ClientState["premiumPayments"] = [
    { policyId: SEED_POLICY_ID, status: "CONFIRMADO", amount: 5_160, reference: "P-61123", at: seedIssued },
  ];
  const seq = { farmer: 1, farm: 1, quote: 0, policy: firstFreePolicyN() - 1, complaint: 0, ref: 0, payoutRef: 0, id: 0 };
  const pad6 = (n: number) => String(n).padStart(6, "0");

  for (const x of EXTRA_SEED) {
    seq.farmer += 1;
    const farmerId = `AG-${pad6(seq.farmer)}`;
    farmers.push({
      farmer: { id: farmerId, name: x.name, phone: x.phone, documentMasked: `•••••••••${x.doc.slice(-5)}`, createdAt: x.createdAt },
      documentId: x.doc,
    });
    for (const f of x.farms) {
      seq.farm += 1;
      const farmId = `LV-${pad6(seq.farm)}`;
      farms.push({
        id: farmId,
        farmerId,
        lat: f.lat,
        lon: f.lon,
        areaHa: f.areaHa,
        crop: "MASSANGO",
        municipio: municipioAt(f.lat, f.lon) ?? "Ombadja",
        provincia: "Cunene",
        pixel: pixelAt(f.lat, f.lon),
        createdAt: x.createdAt,
      });
      if (!f.policy) continue;
      seq.policy += 1;
      seq.payoutRef += 1;
      const premium = seedPremium(f.policy.capital);
      const id = policyId(seq.policy);
      policies.push({
        n: seq.policy,
        id,
        farmerId,
        farmId,
        quoteId: null,
        season: "2018/19",
        status: f.policy.paid ? "ACTIVA" : "PENDENTE_PAGAMENTO",
        productVersion: PRODUCT_VERSION,
        capital: f.policy.capital,
        premium,
        farmerPaid: f.policy.paid,
        issuedAt: f.policy.paid ? f.policy.at : null,
        acceptance: { at: iso(Date.parse(f.policy.at) - 2 * 60_000), termsVersion: PRODUCT_VERSION },
        payoutRef: `P-${78000 + seq.payoutRef}`,
      });
      seq.ref += 1;
      premiumPayments.push(
        f.policy.paid
          ? { policyId: id, status: "CONFIRMADO", amount: premium.farmer, reference: `P-6${pad6(seq.ref).slice(-4)}`, at: f.policy.at }
          : {
              policyId: id,
              status: "FALHADO",
              amount: premium.farmer,
              reference: null,
              failureReason: "Saldo insuficiente na carteira.",
              at: f.policy.at,
            },
      );
    }
  }

  return {
    seq,
    farmers,
    otps: new Map(),
    lastOtpAt: new Map(),
    lockedUntil: new Map(),
    sessions: new Map(),
    farms,
    quotes: [],
    policies,
    premiumPayments,
    notifications: [],
    readIds: new Set(),
    sms: [],
    complaints: [],
    arrival: new Map(),
    ussdSessions: new Map(),
    ussdCapital: new Map(),
  };
}
