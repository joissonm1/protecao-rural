/**
 * Dados fictícios de demonstração, copiados das telas (design/screens/).
 * Não representam estatísticas da NOSSA Seguros.
 */
import type {
  AuditEntry,
  Claim,
  ClaimSummary,
  Dashboard,
  DataSource,
  ClaimStatus,
  ExceptionCase,
  ExceptionReason,
  FailureKind,
  Me,
  Observation,
  Payment,
  Policy,
  PolicySummary,
  Product,
  ProductParams,
  ProductVersion,
  RuleCode,
  SourceComparisonPoint,
} from "@/types";
import {
  DEMO_DATE,
  EXIT_MM,
  PRODUCT_VERSION,
  REAL_DATE,
  REPLAY_SEASON_RAIN,
  SEASON,
  TRIGGER_MM,
  claimId,
  paymentId,
  policyId,
} from "./constants";

/* ---------- Utilizadores (login de demonstração: palavra-passe "demo") ---------- */

export const users: (Me & { password: string })[] = [
  { id: "u-marta", name: "Marta Ngola", email: "marta.ngola@nossa.demo", role: "G", title: "Gestora NOSSA", password: "demo" },
  { id: "u-paulo", name: "Paulo Kiala", email: "paulo.kiala@nossa.demo", role: "O", title: "Operador", password: "demo" },
];

/* ---------- Produto (G3) ---------- */

const baseParams = {
  windowStart: "12-01",
  windowEnd: "03-31",
  primarySource: "CHIRPS v3",
  confirmationSource: "ERA5-Land",
  triggerMm: TRIGGER_MM,
  exitMm: EXIT_MM,
  curve: "LINEAR" as const,
  curveSteps: 4,
  capitalMin: 50_000,
  capitalMax: 100_000,
  ratePct: 12.9,
  subsidyPct: 60,
  subscriptionOpen: "09-15",
  subscriptionClose: "10-31",
  maxRatePct: 20,
};

/**
 * Histórico fictício de 44 épocas (1981–2024) no píxel de Ondjiva: 8 abaixo de 310 mm (18%), como no G3.
 * O G3 recalcula a frequência a partir de T, por isso a lista tem valores dos dois lados do limiar.
 */
const backtestRain = [
  195.3, 240.8, 268.1, 281.4, 290.2, 297.6, 301.9, 305.4,
  ...Array.from({ length: 36 }, (_, i) => 312 + i * 6 + (i % 5) * 7),
];

export const product: Product = {
  id: "PRD-SECA-MASS",
  name: "Seguro de seca massango",
  versions: [
    { version: "v0.3", status: "RASCUNHO", label: "Rascunho", policyCount: 0, params: { ...baseParams } },
    { version: "v0.2", status: "PUBLICADA", label: "Janela única Dez–Mar", publishedAt: "2026-11-12T10:02:55Z", policyCount: 1248, params: { ...baseParams } },
    { version: "v0.1", status: "SUBSTITUIDA", label: "3 fases", policyCount: 0, params: { ...baseParams } },
  ],
  backtest: { pixelName: "Ondjiva", seasonRainMm: backtestRain },
};

const versionNo = (v: string) => Number(v.slice(3));

/** G3: guarda os parâmetros do rascunho. */
export function saveDraft(v: string, params: ProductParams): ProductVersion | undefined {
  const ver = product.versions.find((x) => x.version === v && x.status === "RASCUNHO");
  if (ver) ver.params = params;
  return ver;
}

/** G3: publica o rascunho; a versão em vigor passa a substituída (RN-23: as apólices mantêm a sua versão). */
export function publishDraft(v: string): ProductVersion | undefined {
  const ver = product.versions.find((x) => x.version === v && x.status === "RASCUNHO");
  if (!ver) return undefined;
  product.versions.forEach((x) => {
    if (x.status === "PUBLICADA") x.status = "SUBSTITUIDA";
  });
  Object.assign(ver, { status: "PUBLICADA", label: "Parâmetros actualizados", publishedAt: new Date().toISOString() });
  return ver;
}

/** G3: cria o rascunho seguinte (v0.N+1) a partir dos parâmetros recebidos. */
export function createDraft(params: ProductParams): ProductVersion {
  const next = Math.max(...product.versions.map((x) => versionNo(x.version))) + 1;
  const ver: ProductVersion = { version: `v0.${next}`, status: "RASCUNHO", label: "Rascunho", policyCount: 0, params };
  product.versions.unshift(ver);
  return ver;
}

/* ---------- Carteira (G4) ---------- */

const featured: PolicySummary[] = [
  { id: policyId(123), clientName: "Ndapandula Shikongo", municipio: "Ombadja", capital: 100_000, status: "ACTIVA", issuedAt: "2018-10-20T13:31:00Z", productVersion: PRODUCT_VERSION },
  { id: policyId(124), clientName: "Tchiwana Haimbodi", municipio: "Ombadja", capital: 50_000, status: "ACTIVA", issuedAt: "2018-10-20T15:02:00Z", productVersion: PRODUCT_VERSION },
  { id: policyId(187), clientName: "Kaunapawa Nangolo", municipio: "Cuanhama", capital: 100_000, status: "EM_ANALISE", issuedAt: "2018-10-21T09:12:00Z", productVersion: PRODUCT_VERSION },
  { id: policyId(201), clientName: "Ndahafa Iipumbu", municipio: "Cuanhama", capital: 100_000, status: "ACTIVA", issuedAt: "2018-10-22T11:40:00Z", productVersion: PRODUCT_VERSION },
  { id: policyId(245), clientName: "Coop. Omukwa (membro 12)", municipio: "Ombadja", capital: 50_000, status: "PENDENTE_PAGAMENTO", issuedAt: "2018-10-30T08:20:00Z", productVersion: PRODUCT_VERSION },
  { id: policyId(250), clientName: "Hilma Shaanika", municipio: "Cuanhama", capital: 100_000, status: "ACTIVA", issuedAt: "2018-10-31T16:45:00Z", productVersion: PRODUCT_VERSION },
];

export const POLICIES_TOTAL = 1248;

/** Restantes apólices (nomes fictícios combinados), para a paginação e os filtros do G4 terem onde trabalhar. */
const firstNames = ["Ndeshi", "Tuyeni", "Kauna", "Helvi", "Nangula", "Sakeus", "Petrus", "Johanna", "Ndilimeke", "Lukas", "Mwatile", "Tangeni"];
const lastNames = ["Amutenya", "Nghipandulwa", "Shilongo", "Haufiku", "Iyambo", "Nakale", "Shapumba", "Kandjimi", "Mbumba", "Tobias"];
const generated: PolicySummary[] = Array.from({ length: POLICIES_TOTAL - featured.length }, (_, i) => {
  const n = 251 + i;
  const day = 15 + (i % 47); // 15/09 → 31/10
  const issued = new Date(Date.UTC(2018, 8, day, 8 + (i % 9), (i * 7) % 60));
  return {
    id: policyId(n),
    clientName: `${firstNames[n % firstNames.length]} ${lastNames[(n * 7) % lastNames.length]}`,
    municipio: n % 3 === 0 ? "Cuanhama" : "Ombadja",
    capital: n % 4 === 0 ? 50_000 : 100_000,
    status: n % 29 === 0 ? "PENDENTE_PAGAMENTO" : n % 41 === 0 ? "EM_ANALISE" : n % 97 === 0 ? "TERMINADA" : "ACTIVA",
    issuedAt: issued.toISOString(),
    productVersion: PRODUCT_VERSION,
  } satisfies PolicySummary;
});

export const policies: PolicySummary[] = [...featured, ...generated];

/** "+244 923 456 123" para a apólice n.º 123 (como no G4); varia só nos últimos três dígitos. */
export const policyPhone = (id: string) => `+244 923 456 ${String(Number(id.slice(-6)) % 1000).padStart(3, "0")}`;

export function policyDetail(id: string): Policy | undefined {
  const s = policies.find((p) => p.id === id);
  if (!s) return undefined;
  const premium = Math.round((s.capital * 12.9) / 100);
  const farmer = Math.round(premium * 0.4);
  const pending = new Date(new Date(s.issuedAt).getTime() - 2 * 60_000).toISOString();
  return {
    ...s,
    clientPhone: policyPhone(id),
    farm: { areaHa: 1.5, lat: -17.21, lon: 15.09 },
    pixel: "AGO-CUN-1187",
    premium: { total: premium, farmer, farmerPaid: s.status !== "PENDENTE_PAGAMENTO", sponsor: premium - farmer, sponsorPaid: false },
    history: [
      ...(s.status === "PENDENTE_PAGAMENTO" ? [] : [{ status: "ACTIVA" as const, at: s.issuedAt, note: "pagamento confirmado", rule: "RN-21" as const }]),
      { status: "PENDENTE_PAGAMENTO", at: pending, note: `condições ${PRODUCT_VERSION} aceites`, rule: "RN-20" },
    ],
  };
}

/* ---------- Sinistros (G2, G5, O2) ---------- */

export const claims: ClaimSummary[] = [
  { id: claimId(123), policyId: policyId(123), rainLabel: "195,3 mm", rule: "RN-53", amount: 91_760, status: "APROVADO" },
  { id: claimId(187), policyId: policyId(187), rainLabel: "298,0 / 322,4", rule: "RN-36", amount: null, status: "EM_ANALISE" },
  { id: claimId(201), policyId: policyId(201), rainLabel: "—", rule: "RN-33", amount: null, status: "DADOS_INSUFICIENTES" },
  { id: claimId(123), policyId: policyId(123), rainLabel: "195,3 mm", rule: "RN-51", amount: null, status: "DUPLICADO_REJEITADO" },
];

export const claimDetails: Record<string, Claim> = {
  [claimId(123)]: {
    ...claims[0],
    productVersion: PRODUCT_VERSION,
    replay: true,
    pixel: "AGO-CUN-1187",
    triggerMm: TRIGGER_MM,
    exitMm: EXIT_MM,
    capital: 100_000,
    curve: "LINEAR",
    paymentId: paymentId(123),
    evidence: [
      { sourceId: "chirps-v3", sourceName: "CHIRPS v3", role: "PRINCIPAL", rainMm: 195.3, period: "1/12–31/3", validDays: { valid: 121, total: 121 }, version: "chirps-v3.0-daily", hash: "9f3c…a71e", activates: true, payoutPct: 91.76, payout: 91_760 },
      { sourceId: "era5-land", sourceName: "ERA5-Land", role: "CONFIRMACAO", rainMm: 204.8, period: "1/12–31/3", validDays: { valid: 121, total: 121 }, version: "era5land-2019-05", hash: "c4b1…0d29", activates: true, payoutPct: 84.16, payout: 84_160 },
    ],
    checks: [
      { label: "Concordância das fontes", rule: "RN-36", ok: true },
      { label: "Cobertura ≥ 90%", rule: "RN-33", ok: true },
      { label: "Limite de carteira", rule: "RN-54", ok: true },
    ],
    timeline: [
      { at: "2019-04-01T05:00:00Z", text: "Avaliação da janela executada · evaluate_window" },
      { at: "2019-04-01T05:00:00Z", text: "Sinistro criado e aprovado", rules: ["RN-51", "RN-53"] },
      { at: "2019-04-01T05:01:00Z", text: `Ordem de pagamento ${paymentId(123)} criada`, rules: ["RN-70"] },
      { at: "2019-04-01T05:01:00Z", text: "SMS enviado ao cliente: «Choveu 195 mm, abaixo do limite de 310 mm. Vai receber 91 760 Kz.»", rules: ["RN-55"] },
      { at: "2019-04-02T08:14:00Z", text: "Nova avaliação pedida → {status} devolveu este sinistro", status: "DUPLICADO_REJEITADO", rules: ["RN-51"], muted: true },
    ],
  },
  [claimId(187)]: {
    ...claims[1],
    productVersion: PRODUCT_VERSION,
    replay: true,
    pixel: "AGO-CUN-1204",
    triggerMm: TRIGGER_MM,
    exitMm: EXIT_MM,
    capital: 100_000,
    curve: "LINEAR",
    evidence: [
      { sourceId: "chirps-v3", sourceName: "CHIRPS v3", role: "PRINCIPAL", rainMm: 298.0, period: "1/12–31/3", validDays: { valid: 121, total: 121 }, version: "chirps-v3.0-daily", hash: "41aa…90cf", activates: true, payoutPct: 9.6, payout: 9_600 },
      { sourceId: "era5-land", sourceName: "ERA5-Land", role: "CONFIRMACAO", rainMm: 322.4, period: "1/12–31/3", validDays: { valid: 121, total: 121 }, version: "era5land-2019-05", hash: "d02e…5b14", activates: false, payoutPct: 0, payout: 0 },
    ],
    checks: [{ label: "Concordância das fontes", rule: "RN-36", ok: false }],
    timeline: [{ at: "2019-04-01T05:00:00Z", text: "Conflito de fontes → fila do Operador", rules: ["RN-36"] }],
  },
  [claimId(201)]: {
    ...claims[2],
    productVersion: PRODUCT_VERSION,
    replay: true,
    pixel: "AGO-CUN-1230",
    triggerMm: TRIGGER_MM,
    exitMm: EXIT_MM,
    capital: 100_000,
    curve: "LINEAR",
    evidence: [
      { sourceId: "chirps-v3", sourceName: "CHIRPS v3", role: "PRINCIPAL", rainMm: null, period: "1/12–31/3", validDays: { valid: 99, total: 121 }, version: "chirps-v3.0-daily", hash: "7e20…c3a8", activates: false, payoutPct: 0, payout: 0 },
    ],
    checks: [{ label: "Cobertura ≥ 90%", rule: "RN-33", ok: false }],
    timeline: [{ at: "2019-04-02T03:30:00Z", text: "Cobertura de 82% abaixo de 90% → fila do Operador", rules: ["RN-33"] }],
  },
};

/**
 * Sinistros aprovados das outras ordens do G6 (124, 140, 152). Só têm detalhe: a lista do G5 mantém as
 * linhas do design. Mesma chuva e evidência do 123, com o capital da apólice.
 */
function approvedClaim(n: number, policyN: number, capital: number): Claim {
  const base = claimDetails[claimId(123)];
  const pay = Math.floor((capital * 9176) / 10_000);
  const summary: ClaimSummary = { id: claimId(n), policyId: policyId(policyN), rainLabel: "195,3 mm", rule: "RN-53", amount: pay, status: "APROVADO" };
  return {
    ...base,
    ...summary,
    capital,
    paymentId: paymentId(n),
    evidence: base.evidence.map((e) => ({ ...e, payout: Math.floor((capital * e.payoutPct) / 100) })),
    timeline: [
      { at: "2019-04-01T05:00:00Z", text: "Sinistro criado e aprovado", rules: ["RN-51", "RN-53"] },
      { at: "2019-04-01T05:01:00Z", text: `Ordem de pagamento ${paymentId(n)} criada`, rules: ["RN-70"] },
    ],
  };
}
claimDetails[claimId(124)] = approvedClaim(124, 124, 50_000);
claimDetails[claimId(140)] = approvedClaim(140, 201, 100_000);
claimDetails[claimId(152)] = approvedClaim(152, 250, 100_000);

/* ---------- Pagamentos (G6) ---------- */

export const payments: Payment[] = [
  { id: paymentId(123), claimId: claimId(123), clientName: "Ndapandula Shikongo", amount: 91_760, status: "CONFIRMADO", attempts: 1, maxAttempts: 3, reference: "P-77812" },
  { id: paymentId(124), claimId: claimId(124), clientName: "Tchiwana Haimbodi", amount: 45_880, status: "ENVIADO", attempts: 1, maxAttempts: 3, reference: "P-77813" },
  { id: paymentId(140), claimId: claimId(140), clientName: "Ndahafa Iipumbu", amount: 91_760, status: "PENDENTE", attempts: 0, maxAttempts: 3, reference: null },
  { id: paymentId(152), claimId: claimId(152), clientName: "Hilma Shaanika", amount: 91_760, status: "FALHADO", attempts: 3, maxAttempts: 3, reference: null, failureReason: "carteira Unitel Money inactiva" },
];

/** G6 "Tentar de novo": envia de novo e acerta os totais por estado do painel. */
export function retryPayment(id: string): Payment | undefined {
  const p = payments.find((x) => x.id === id);
  if (!p) return undefined;
  if (p.status === "FALHADO") {
    const move = (status: Payment["status"], by: 1 | -1) => {
      const row = dashboard.paymentsByStatus.find((r) => r.status === status);
      if (row) Object.assign(row, { count: row.count + by, amount: row.amount + by * p.amount });
    };
    move("FALHADO", -1);
    move("ENVIADO", 1);
  }
  // Tentativa manual do Gestor: as 3 automáticas (RN-71) já se esgotaram, por isso o contador não passa de 3/3.
  Object.assign(p, { status: "ENVIADO", attempts: Math.min(p.attempts + 1, p.maxAttempts), reference: p.reference ?? "P-77814", failureReason: undefined });
  return p;
}

/* ---------- Painel (G2) ---------- */

/** Série por década, lida do gráfico do G2 (ilustrativa): medida termina em 195,3 mm a 31/3. */
const decades = ["12-01", "12-11", "12-21", "01-01", "01-11", "01-21", "02-01", "02-11", "02-21", "03-01", "03-11", "03-21", "03-31"];
const measured = [0, 5, 12, 22, 38, 55, 70, 85, 102, 128, 150, 172, 195.3];
const normal = [0, 8, 18, 30, 48, 66, 82, 98, 116, 140, 160, 180, 196];

export const dashboard: Dashboard = {
  season: SEASON,
  productVersion: PRODUCT_VERSION,
  activePolicies: { total: 1248, byMunicipio: { Ombadja: 812, Cuanhama: 436 } },
  exposedCapital: 118_400_000,
  maxPerEvent: 118_400_000,
  premiums: { total: 15_300_000, farmers: 6_100_000, sponsorReceivable: 9_200_000 },
  payouts: { total: 72_900_000, approved: 1096, lossRatioPct: 477 },
  triggerMm: TRIGGER_MM,
  exitMm: EXIT_MM,
  rainSeries: decades.map((d, i) => ({ date: d, measured: measured[i], normal: normal[i] })),
  attention: [
    { kind: "EXCEPCOES", title: "14 casos em análise", detail: "9 conflito de fontes · 4 dados insuficientes · 1 reclamação", href: "/operador" },
    { kind: "FONTE", title: "ERA5-Land atrasado 6 dias", detail: "Contingência pronta", rule: "RN-34", href: "/gestor/fontes" },
    { kind: "PAGAMENTOS", title: "3 pagamentos falhados", detail: "Após 3 tentativas", rule: "RN-71", href: "/gestor/pagamentos" },
    { kind: "LIMITE_CARTEIRA", title: "Limite de carteira · lote de 412 apólices", detail: "100% em > 30% da carteira · confirmação do Gestor", rule: "RN-54", href: "/gestor", caseId: claimId(260) },
  ],
  paymentsByStatus: [
    { status: "CONFIRMADO", count: 855, amount: 56_900_000 },
    { status: "ENVIADO", count: 164, amount: 10_900_000 },
    { status: "PENDENTE", count: 74, amount: 4_900_000 },
    { status: "FALHADO", count: 3, amount: 200_000 },
  ],
  recentClaims: claims,
};

/* ---------- Fontes (G7) ---------- */

export const sources: DataSource[] = [
  { id: "chirps-v3", name: "CHIRPS v3", role: "PRINCIPAL", description: "Fonte principal · satélite + estações · ~5 km", status: "EM_DIA", lastIngestAt: "2019-04-02T05:00:00Z", delayDays: 2, validDays: { valid: 121, total: 121 }, note: "Ficheiros COG do CHC lidos por ponto. Cache local para o ambiente isolado." },
  { id: "era5-land", name: "ERA5-Land", role: "CONFIRMACAO", description: "Confirmação · reanálise · ~9 km", status: "ATRASADO", lastIngestAt: "2019-03-27T05:00:00Z", delayDays: 6, validDays: { valid: 116, total: 121 }, note: "Atraso dentro do previsto. Se passar 10 dias após o fim da janela aplica-se a contingência (RN-34)." },
  { id: "inamet-ondjiva", name: "INAMET · Ondjiva", role: "REFERENCIA", description: "Referência nacional · estação", status: "A_PEDIR_ACESSO", note: "Acesso solicitado no workshop de 14/11. Hipótese a validar." },
];

/**
 * G7 "Principal vs confirmação": 12 épocas, VALORES ILUSTRATIVOS lidos do gráfico do design (decisão 7).
 * Marcadas as duas épocas em que as fontes dariam decisões diferentes.
 */
const SEASON_MM: [number, number][] = [
  [448, 435], [512, 499], [298, 322], [496, 480], [256, 271], [472, 456],
  [200, 220], [504, 488], [304, 331], [460, 450], [288, 296], [484, 472],
];
export const sourceComparison: SourceComparisonPoint[] = SEASON_MM.map(([principalMm, confirmationMm], i) => {
  const from = 2007 + i;
  return {
    season: `${from}/${String(from + 1).slice(2)}`,
    principalMm,
    confirmationMm,
    conflict: i === 2 || i === 8,
  };
});

export const observations: Observation[] = [
  { date: "2019-03-31", sourceId: "chirps-v3", sourceName: "CHIRPS v3", pixel: "AGO-CUN-1187", mm: 0, version: "v3.0", batchHash: "9f3c…a71e", valid: true },
  { date: "2019-03-30", sourceId: "chirps-v3", sourceName: "CHIRPS v3", pixel: "AGO-CUN-1187", mm: 2.4, version: "v3.0", batchHash: "9f3c…a71e", valid: true },
  { date: "2019-03-29", sourceId: "chirps-v3", sourceName: "CHIRPS v3", pixel: "AGO-CUN-1204", mm: -3, version: "v3.0", batchHash: "77ad…e012", valid: false, rule: "RN-32" },
  { date: "2019-03-27", sourceId: "era5-land", sourceName: "ERA5-Land", pixel: "AGO-CUN-1187", mm: 1.1, version: "2019-05", batchHash: "c4b1…0d29", valid: true },
];

/* ---------- Auditoria (G8) ---------- */

export const audit: AuditEntry[] = [
  { at: "2019-04-02T08:14:07Z", actor: "sistema", operation: "SINISTRO_DUPLICADO_REJEITADO", entity: "SINISTRO", entityId: claimId(123), rule: "RN-51", hash: "b8e2…41c0", prevHash: "5d17…9ab3" },
  { at: "2019-04-01T05:01:12Z", actor: "sistema", operation: "SMS_ENVIADO", entity: "APOLICE", entityId: policyId(123), rule: "RN-55", hash: "5d17…9ab3", prevHash: "e09a…22f1" },
  { at: "2019-04-01T05:01:02Z", actor: "sistema", operation: "PAGAMENTO_CRIADO", entity: "PAGAMENTO", entityId: paymentId(123), rule: "RN-70", hash: "e09a…22f1", prevHash: "a3c4…7d10" },
  { at: "2019-04-01T05:00:41Z", actor: "sistema", operation: "SINISTRO_APROVADO", entity: "SINISTRO", entityId: claimId(123), rule: "RN-53", hash: "a3c4…7d10", prevHash: "1f66…c8e5" },
  { at: "2019-03-31T17:20:03Z", actor: "paulo.kiala", operation: "DECISAO_OPERADOR · aguardar", entity: "DECISAO_OPERADOR", entityId: claimId(201), rule: "RN-81", hash: "1f66…c8e5", prevHash: "0b9d…3e7a" },
  { at: "2026-11-12T10:02:55Z", actor: "marta.ngola", operation: "PRODUTO_PUBLICADO v0.2", entity: "PRODUTO", entityId: "PRD-SECA-MASS", rule: "RN-23", hash: "0b9d…3e7a", prevHash: "…" },
];

/* ---------- Operador (O1) ---------- */

export const exceptions: ExceptionCase[] = [
  { id: claimId(187), reason: "CONFLITO_FONTES", policyLabel: `${policyId(187)} · Cuanhama`, evidence: "298,0 / 322,4 mm", openedAt: "2019-04-02T07:30:00Z", dueAt: "2019-04-12", readOnly: false },
  { id: claimId(201), reason: "DADOS_INSUFICIENTES", policyLabel: `${policyId(201)} · Cuanhama`, evidence: "82% dias válidos", openedAt: "2019-04-02T04:30:00Z", dueAt: "2019-04-12", readOnly: false },
  { id: claimId(233), reason: "FONTE_INDISPONIVEL", policyLabel: `${policyId(233)} · Ombadja`, evidence: "ERA5 e INAMET em falta", openedAt: "2019-04-01T09:30:00Z", dueAt: "2019-04-11", readOnly: false },
  { id: "RC-2019-000004", reason: "RECLAMACAO", policyLabel: `${policyId(140)} · Ombadja`, evidence: "«Perdi a colheita e não recebi»", openedAt: "2019-03-31T09:30:00Z", dueAt: "2019-04-10", readOnly: false },
  { id: claimId(260), reason: "LIMITE_CARTEIRA", policyLabel: "Lote 412 apólices · Ombadja", evidence: "100% em > 30% da carteira", openedAt: "2019-04-02T06:30:00Z", dueAt: "2019-04-05", readOnly: true },
];

/* ---------- Relógio demo (G9) ---------- */

export const demoClock = { simulated: DEMO_DATE, real: REAL_DATE };

const DAY_MS = 86_400_000;

/** G9 "Fixar data" e "+1 década / +1 mês". Mantém a hora do relógio. */
export function setDemoClock(body: { date?: string; advance?: "DECADA" | "MES" }) {
  const cur = new Date(demoClock.simulated);
  if (body.date) {
    const [y, m, day] = body.date.split("-").map(Number);
    cur.setUTCFullYear(y, m - 1, day);
  } else if (body.advance === "DECADA") cur.setTime(cur.getTime() + 10 * DAY_MS);
  else if (body.advance === "MES") cur.setUTCMonth(cur.getUTCMonth() + 1);
  demoClock.simulated = cur.toISOString().replace(".000Z", "Z");
  return demoClock;
}

/* ---------- Repetição de época (G9) ---------- */

export const REPLAY_SEASONS = REPLAY_SEASON_RAIN;
const TOTAL_DECADES = 12;
export const replay = { season: "2018/19" as keyof typeof REPLAY_SEASONS | null, decade: TOTAL_DECADES };

const rainAt = (season: keyof typeof REPLAY_SEASONS, decade: number) =>
  decade >= TOTAL_DECADES ? REPLAY_SEASONS[season] : Math.round(((REPLAY_SEASONS[season] * decade) / TOTAL_DECADES) * 10) / 10;

/** Cada consulta avança uma década até ao fim (o G9 pergunta de tempos a tempos). */
export function replayStatus(advance = false) {
  if (advance && replay.season && replay.decade < TOTAL_DECADES) replay.decade += 1;
  return {
    season: replay.season,
    decade: replay.decade,
    totalDecades: TOTAL_DECADES,
    rainMm: replay.season ? rainAt(replay.season, replay.decade) : 0,
  };
}

export function startReplay(season: keyof typeof REPLAY_SEASONS) {
  replay.season = season;
  replay.decade = 1;
  return replayStatus();
}

/* ---------- Falhas injectadas (G9 → O1) ---------- */

const FAILURES: Record<FailureKind, { reason: ExceptionReason; rule: RuleCode; status: ClaimStatus; rain: string; evidence: string; text: string }> = {
  FONTE_INDISPONIVEL: { reason: "FONTE_INDISPONIVEL", rule: "RN-34", status: "EM_ANALISE", rain: "—", evidence: "CHIRPS em falta", text: "CHIRPS não publicou → contingência" },
  DIAS_EM_FALTA: { reason: "DADOS_INSUFICIENTES", rule: "RN-33", status: "DADOS_INSUFICIENTES", rain: "—", evidence: "82% dias válidos", text: "Cobertura de 82% abaixo de 90% → fila do Operador" },
  VALOR_INVALIDO: { reason: "DADOS_INSUFICIENTES", rule: "RN-32", status: "DADOS_INSUFICIENTES", rain: "—", evidence: "−3 mm e 350 mm/dia excluídos", text: "Valores inválidos excluídos (−3 mm, 350 mm/dia) → fila do Operador" },
  CONFLITO: { reason: "CONFLITO_FONTES", rule: "RN-36", status: "EM_ANALISE", rain: "298,0 / 322,4", evidence: "298,0 / 322,4 mm", text: "Conflito de fontes → fila do Operador" },
};

let injected = 0;
const injectedIds: string[] = [];

/** Cria o caso na fila do Operador (O1), no sinistro e na lista. O número sai da série 300+ do seed. */
export function injectFailure(kind: FailureKind) {
  const f = FAILURES[kind];
  injected += 1;
  const n = 300 + injected;
  const id = claimId(n);
  const at = demoClock.simulated;
  const due = new Date(new Date(at).getTime() + 10 * DAY_MS).toISOString().slice(0, 10);
  const summary: ClaimSummary = { id, policyId: policyId(n), rainLabel: f.rain, rule: f.rule, amount: null, status: f.status };
  claims.unshift(summary);
  claimDetails[id] = {
    ...summary,
    productVersion: PRODUCT_VERSION,
    replay: true,
    pixel: "AGO-CUN-1187",
    triggerMm: TRIGGER_MM,
    exitMm: EXIT_MM,
    capital: 100_000,
    curve: "LINEAR",
    evidence: [],
    checks: [{ label: "Falha injectada (demo 10)", rule: f.rule, ok: false }],
    timeline: [{ at, text: f.text, rules: [f.rule] }],
  };
  exceptions.unshift({ id, reason: f.reason, policyLabel: `${policyId(n)} · Cuanhama`, evidence: f.evidence, openedAt: at, dueAt: due, readOnly: false });
  injectedIds.push(id);
  return { caseId: id };
}

/** Volta ao seed: relógio, repetição e casos injectados. */
export function resetDemo() {
  demoClock.simulated = DEMO_DATE;
  replay.season = "2018/19";
  replay.decade = TOTAL_DECADES;
  for (const id of injectedIds.splice(0)) {
    const i = claims.findIndex((c) => c.id === id);
    if (i >= 0) claims.splice(i, 1);
    const j = exceptions.findIndex((e) => e.id === id);
    if (j >= 0) exceptions.splice(j, 1);
    delete claimDetails[id];
  }
  return demoClock;
}
