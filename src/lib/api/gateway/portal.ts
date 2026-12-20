/**
 * Portal (Gestor G1–G10, Operador O1–O2) e modo de demonstração: rotas do contrato do front → backend real.
 * Devolve os tipos de `src/types/api.ts`. Onde o backend ainda não tem um dado, o campo fica vazio
 * (lista vazia, "n/d") e nunca é inventado (regra 11 do CLAUDE.md).
 */
import type {
  BasisRiskEvidence,
  PortfolioSummary,
  Quadrant,
  QuadrantPair,
  StationAnnualRow,
  StationMonthlyRow,
  StationPrecipitation,
  AutomationJob,
  DemoSms,
  AuditEntity,
  AuditEntry,
  AuditVerifyResult,
  Claim,
  ClaimSummary,
  Dashboard,
  DashboardAlert,
  DataSource,
  DecisionRequest,
  DemoClock,
  DemoProduct,
  EvidenceIndicator,
  ExceptionCase,
  ExceptionDetail,
  FailureKind,
  FarmProfile,
  LandUse,
  LoginRequest,
  LoginResponse,
  Me,
  Municipio,
  Observation,
  Page,
  Payment,
  PaymentStatus,
  Policy,
  PolicySummary,
  PortfolioStress,
  Product,
  ProductCatalogItem,
  ProductParams,
  ProductVersion,
  QuadrantsReport,
  ReplayStatus,
  Role,
  RuleCode,
  SecondOpinionFlag,
  SourceComparisonPoint,
  SourceHierarchy,
  SourceStatus,
  SourceTier,
  TimelineEvent,
  AdminAnnouncement,
  AnnouncementInput,
} from "../../../types";
import { claimStatus as clientClaimStatus, toAnnouncement } from "./client";
import { ACTIVE_REGIONS, REFERENCE_POINTS } from "../../geo/coverage";
import { GatewayError, type Backend } from "./http";
import {
  parseConfig,
  toConfigJson,
  toProductParams,
  versionLabel,
  versionNumber,
  type Raw,
} from "./product";
import {
  CONFIRMATION_SOURCE,
  DECISION_SOURCE,
  IdMap,
  isUuid,
  jwtExpiry,
  kz,
  mm1,
  municipio,
  num,
  num0,
  sourceName,
  toLocal,
} from "./util";

export interface PortalCtx {
  be: Backend;
  ids: IdMap;
  token: string | null;
  catalog: () => Promise<Raw[]>;
}

/** Os nomes da API trazem travessões («Seca — Milho»); no portal usa-se o ponto médio (D-030). */
const dashless = (name: string) => (name ?? "").replace(/\s+[—–-]\s+/g, " · ");
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/* ---------- Campanha que o portal mostra (decisão 154) ---------- */

export type CampaignView = { mode: "PRODUCTION" | "REPLAY"; season?: string };
const campaignCache = new WeakMap<Backend, { at: number; token: string | null; v: CampaignView }>();

/**
 * Com o relógio de demonstração activo (`replayActive`), o backend grava todas as novas simulações e adesões,
 * também as da app, na campanha REPLAY com a época do relógio (quotes.service). O portal segue o mesmo relógio:
 * mostra REPLAY enquanto a demonstração estiver activa e a campanha real fora dela. Sem acesso ao relógio
 * (Operador), fica na campanha real.
 */
export async function campaign(ctx: PortalCtx): Promise<CampaignView> {
  const hit = campaignCache.get(ctx.be);
  if (hit && hit.token === ctx.token && Date.now() - hit.at < 10_000) return hit.v;
  const v: CampaignView = await ctx.be
    .get<Raw>("/demo/clock", ctx.token)
    .then((c): CampaignView => (c?.replayActive ? { mode: "REPLAY", season: c.replaySeason ?? undefined } : { mode: "PRODUCTION" }))
    .catch((): CampaignView => ({ mode: "PRODUCTION" }));
  campaignCache.set(ctx.be, { at: Date.now(), token: ctx.token, v });
  return v;
}

const inCampaign = async (ctx: PortalCtx, path: string) => `${path}?campaignMode=${(await campaign(ctx)).mode}`;

const DAY = 24 * 3600 * 1000;
const q = (o: Record<string, unknown>) => {
  const s = new URLSearchParams();
  for (const [k, v] of Object.entries(o))
    if (v !== undefined && v !== null && v !== "") s.set(k, String(v));
  const t = s.toString();
  return t ? `?${t}` : "";
};

/* ---------- Sessão (G1) ---------- */

const ROLE: Record<string, Role> = { MANAGER: "G", OPERATOR: "O", CLIENT: "C" };
const TITLE: Record<string, string> = {
  MANAGER: "Gestor NOSSA",
  OPERATOR: "Operador",
  CLIENT: "Agricultor",
};

export const toMe = (u: Raw): Me => ({
  id: u.id,
  name: u.name,
  email: u.email ?? "",
  role: ROLE[u.role] ?? "C",
  title: TITLE[u.role] ?? "",
});

export async function login(
  ctx: PortalCtx,
  b: LoginRequest,
): Promise<LoginResponse> {
  const r = await ctx.be.post<Raw>("/auth/login", {
    email: b.email.trim(),
    password: b.password,
  });
  return {
    token: r.accessToken,
    expiresAt: jwtExpiry(r.accessToken),
    user: toMe(r.user),
  };
}

export async function me(ctx: PortalCtx): Promise<Me> {
  return toMe(await ctx.be.get<Raw>("/me", ctx.token));
}

/* ---------- Ids ---------- */

async function resolve(
  ctx: PortalCtx,
  id: string,
  reload: () => Promise<void>,
  what: string,
): Promise<string> {
  const known = ctx.ids.uuid(id);
  if (known) return known;
  await reload();
  const again = ctx.ids.uuid(id);
  if (!again)
    throw new GatewayError(404, {
      code: "NAO_ENCONTRADO",
      message: `Não encontrámos ${what}.`,
    });
  return again;
}

export const policyId = (ctx: PortalCtx, id: string) =>
  resolve(
    ctx,
    id,
    async () =>
      void (await ctx.be.get<Raw[]>(await inCampaign(ctx, "/admin/policies"), ctx.token)).forEach(
        (p) => ctx.ids.label(p.id, p.policyNumber),
      ),
    "esta apólice",
  );
const claimId = (ctx: PortalCtx, id: string) =>
  resolve(
    ctx,
    id,
    async () =>
      void (await ctx.be.get<Raw[]>(await inCampaign(ctx, "/admin/claims"), ctx.token)).forEach((c) =>
        ctx.ids.label(c.id, null, "SN-"),
      ),
    "este sinistro",
  );
const paymentId = (ctx: PortalCtx, id: string) =>
  resolve(
    ctx,
    id,
    async () =>
      void (await ctx.be.get<Raw[]>("/admin/payments", ctx.token)).forEach(
        (p) => ctx.ids.label(p.id, null, "PG-"),
      ),
    "este pagamento",
  );
const exceptionId = (ctx: PortalCtx, id: string) =>
  resolve(
    ctx,
    id,
    async () =>
      void (await ctx.be.get<Raw[]>("/ops/exceptions", ctx.token)).forEach(
        (e) => ctx.ids.label(e.id, null, "EX-"),
      ),
    "este caso",
  );

/* ---------- Produto (G3) ---------- */

const VERSION_STATUS: Record<string, ProductVersion["status"]> = {
  DRAFT: "RASCUNHO",
  PUBLISHED: "PUBLICADA",
  ARCHIVED: "ARQUIVADA",
};

function toProduct(p: Raw, policiesByVersion: Map<string, number>): Product {
  const versions = ((p.versions as Raw[]) ?? [])
    .slice()
    .sort((a, b) => num0(a.version) - num0(b.version))
    .map((v): ProductVersion => ({
      version: versionLabel(v.version),
      status: VERSION_STATUS[v.status] ?? "RASCUNHO",
      label: (v.configJson?.windows?.[0]?.label as string) ?? p.name,
      publishedAt: v.publishedAt ?? undefined,
      policyCount: policiesByVersion.get(v.id) ?? 0,
      params: toProductParams(parseConfig(v.configJson)),
    }));
  return {
    id: p.id,
    name: dashless(p.name),
    versions,
    backtest: { pixelName: "n/d", seasonRainMm: [] },
  };
}

async function policiesByVersion(ctx: PortalCtx) {
  const m = new Map<string, number>();
  for (const p of await ctx.be
    .get<Raw[]>(await inCampaign(ctx, "/admin/policies"), ctx.token)
    .catch(() => [] as Raw[])) {
    m.set(p.productVersionId, (m.get(p.productVersionId) ?? 0) + 1);
  }
  return m;
}

export async function products(ctx: PortalCtx): Promise<Product[]> {
  const [list, counts] = await Promise.all([
    ctx.be.get<Raw[]>("/admin/products", ctx.token),
    policiesByVersion(ctx),
  ]);
  return list.map((p) => toProduct(p, counts));
}

/** Id do produto: UUID do backend; qualquer outro valor (ex.: o id antigo do mock) é o produto piloto. */
async function productUuid(ctx: PortalCtx, id: string): Promise<string> {
  if (isUuid(id)) return id;
  const list = await ctx.be.get<Raw[]>("/admin/products", ctx.token);
  const p =
    list.find((x) => x.code === id) ?? list.find((x) => x.isPilot) ?? list[0];
  if (!p)
    throw new GatewayError(404, {
      code: "NAO_ENCONTRADO",
      message: "Não há produtos.",
    });
  return p.id;
}

export async function product(ctx: PortalCtx, id: string): Promise<Product> {
  const uuid = await productUuid(ctx, id);
  const [p, counts] = await Promise.all([
    ctx.be.get<Raw>(`/admin/products/${uuid}`, ctx.token),
    policiesByVersion(ctx),
  ]);
  return toProduct(p, counts);
}

/** Guardar um rascunho cria uma versão nova no backend (as versões são imutáveis, RN-23). */
export async function createVersion(
  ctx: PortalCtx,
  id: string,
  params: ProductParams,
): Promise<ProductVersion> {
  const uuid = await productUuid(ctx, id);
  const p = await ctx.be.get<Raw>(`/admin/products/${uuid}`, ctx.token);
  const versions = ((p.versions as Raw[]) ?? [])
    .slice()
    .sort((a, b) => num0(b.version) - num0(a.version));
  const base = versions.find((v) => v.status === "PUBLISHED") ?? versions[0];
  const created = await ctx.be.post<Raw>(
    `/admin/products/${uuid}/versions`,
    {
      settlementModel: params.settlementModel ?? base?.settlementModel,
      configJson: toConfigJson(base?.configJson ?? {}, params),
      termsText: base?.termsText ?? "",
    },
    ctx.token,
  );
  return toProduct({ ...p, versions: [created] }, new Map()).versions[0];
}

export async function publishVersion(
  ctx: PortalCtx,
  id: string,
  v: string,
): Promise<ProductVersion> {
  const uuid = await productUuid(ctx, id);
  await ctx.be.post<Raw>(
    `/admin/products/${uuid}/versions/${versionNumber(v)}/publish`,
    {},
    ctx.token,
  );
  const prod = await product(ctx, uuid);
  return (
    prod.versions.find((x) => x.version === versionLabel(versionNumber(v))) ??
    prod.versions[prod.versions.length - 1]
  );
}

export async function catalogItems(
  ctx: PortalCtx,
): Promise<ProductCatalogItem[]> {
  return (await ctx.catalog()).map((p) => {
    const latest =
      ((p.versions as Raw[]) ?? []).find((v) => v.id === p.latestVersionId) ??
      (p.versions as Raw[])?.[0];
    const cfg = parseConfig(latest?.configJson);
    const fmt = (md: string) => md.split("-").reverse().join("/");
    const available = p.active !== false && inActiveCoverage(cfg.inamet?.regionName);
    return {
      id: p.id,
      name: dashless(p.name),
      pilot: Boolean(p.isPilot),
      region: cfg.inamet?.regionName ?? "n/d",
      crop: cfg.inamet?.crop ?? "n/d",
      direction: cfg.direction,
      windowLabel: `${fmt(cfg.windowStart)} a ${fmt(cfg.windowEnd)}`,
      // Frase simples, como no contrato (mocks): sem «T/E», que são siglas do portal.
      limitsLabel: limitsLabel(cfg),
      note: !available
        ? "Fora da zona coberta nesta campanha."
        : p.isPilot
          ? "Produto piloto da plataforma."
          : p.active
            ? "Disponível para adesão nesta zona."
            : "Ainda não está disponível para adesão.",
      available,
    };
  });
}

/** «Começa a pagar abaixo de 75% da chuva normal; paga tudo abaixo de 45%» ou, em mm, «… abaixo de 310 mm; …». */
function limitsLabel(cfg: ReturnType<typeof parseConfig>): string {
  const ex = cfg.direction === "EXCESSO";
  const t = cfg.pctTiers;
  if (t?.length) {
    const first = t[0].limitPct;
    const full = t.reduce((a, b) => (b.payoutPct >= a.payoutPct ? b : a)).limitPct;
    return ex
      ? `Começa a pagar acima de ${first}% da chuva normal; paga tudo acima de ${full}%`
      : `Começa a pagar abaixo de ${first}% da chuva normal; paga tudo abaixo de ${full}%`;
  }
  return ex
    ? `Começa a pagar acima de ${cfg.triggerMm} mm; paga tudo com ${cfg.exitMm} mm ou mais`
    : `Começa a pagar abaixo de ${cfg.triggerMm} mm; paga tudo com ${cfg.exitMm} mm ou menos`;
}

/** O produto é de uma província da cobertura activa (pelo `regionName` do INAMET). */
function inActiveCoverage(regionName: string | undefined): boolean {
  const n = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const r = n(regionName ?? "");
  return ACTIVE_REGIONS.some((a) => r.includes(n(a.provincia)));
}

export async function demoProduct(ctx: PortalCtx): Promise<DemoProduct> {
  const items = await catalogItems(ctx);
  const active = items.find((i) => i.pilot) ?? items[0];
  if (!active)
    throw new GatewayError(404, {
      code: "NAO_ENCONTRADO",
      message: "Não há produtos publicados.",
    });
  return { active, available: items };
}

/* ---------- Carteira (G4) ---------- */

function toPolicySummary(ctx: PortalCtx, p: Raw): PolicySummary {
  return {
    id: ctx.ids.label(p.id, p.policyNumber),
    clientName: p.user?.name ?? "n/d",
    municipio: municipio(p.farm?.municipality),
    capital: kz(p.capitalKz),
    status: p.status,
    issuedAt: p.issuedAt ?? p.createdAt,
    productVersion: versionLabel(p.product?.version ?? 1),
    productCode: p.product?.code ?? undefined,
    productName: shortProductName(p.product?.name),
    province: p.farm?.province ?? undefined,
  };
}

/** «Seguro de Seca — Milho (Cuanza Sul)» → «Milho». Sem o padrão, o nome como vem. */
export function shortProductName(name: unknown): string | undefined {
  if (typeof name !== "string" || !name) return undefined;
  const m = /—\s*([^()]+?)\s*(\(|$)/.exec(name);
  return (m?.[1] ?? name).trim();
}

type PolicyQuery = { status?: string; municipio?: string; product?: string; province?: string; q?: string; page?: number };

/**
 * Decisão 200: os filtros vão à API (estado, produto, província e pesquisa por n.º, nome ou telefone). Os mesmos
 * filtros repetem-se aqui, para uma API que ainda não os conheça; a paginação continua a ser feita no gateway.
 */
export async function policies(ctx: PortalCtx, f: PolicyQuery): Promise<Page<PolicySummary>> {
  const mode = (await campaign(ctx)).mode;
  const raw = await ctx.be.get<Raw[]>(
    `/admin/policies${q({ campaignMode: mode, status: f.status, product: f.product, province: f.province, q: f.q })}`,
    ctx.token,
  );
  const needle = (f.q ?? "").trim().toLowerCase();
  const digits = needle.replace(/\s+/g, "");
  const items = raw
    .filter(
      (p) =>
        (!f.product || p.product?.code === f.product) &&
        (!f.province || String(p.farm?.province ?? "").toLowerCase() === f.province.toLowerCase()) &&
        (!needle ||
          `${p.policyNumber ?? ""} ${p.user?.name ?? ""}`.toLowerCase().includes(needle) ||
          (digits.length >= 3 && String(p.user?.phone ?? "").includes(digits))),
    )
    .map((p) => toPolicySummary(ctx, p))
    .filter((p) => (!f.status || p.status === f.status) && (!f.municipio || p.municipio === f.municipio));
  const pageSize = 20;
  const page = Math.max(1, Number(f.page ?? 1));
  return {
    items: items.slice((page - 1) * pageSize, page * pageSize),
    total: items.length,
    page,
    pageSize,
  };
}

/** Decisão 200: resumo da carteira para os separadores e filtros do G4. */
export async function policiesSummary(
  ctx: PortalCtx,
  f: { product?: string; province?: string; q?: string },
): Promise<PortfolioSummary> {
  const mode = (await campaign(ctx)).mode;
  const r = await ctx.be.get<Raw>(
    `/admin/policies/summary${q({ campaignMode: mode, product: f.product, province: f.province, q: f.q })}`,
    ctx.token,
  );
  return {
    total: num0(r.total),
    totalCapital: kz(r.totalCapitalKz),
    byStatus: (r.byStatus ?? {}) as PortfolioSummary["byStatus"],
    byProduct: ((r.byProduct as Raw[]) ?? []).map((p) => ({
      code: String(p.code),
      name: shortProductName(p.name) ?? String(p.code),
      count: num0(p.count),
    })),
    byProvince: ((r.byProvince as Raw[]) ?? []).map((p) => ({ province: String(p.province), count: num0(p.count) })),
  };
}

export async function policy(ctx: PortalCtx, id: string): Promise<Policy> {
  const uuid = await policyId(ctx, id);
  const p = await ctx.be.get<Raw>(`/admin/policies/${uuid}`, ctx.token);
  const history: Policy["history"] = [
    {
      status: "PENDENTE_PAGAMENTO",
      at: p.createdAt,
      note: "Simulação aceite",
      rule: "RN-20",
    },
  ];
  if (p.issuedAt)
    history.push({
      status: "ACTIVA",
      at: p.issuedAt,
      note: "Prémio pago e apólice emitida",
      rule: "RN-22",
    });
  if (p.status === "ENCERRADA" || p.status === "CANCELADA")
    history.push({
      status: p.status,
      at: p.updatedAt ?? p.issuedAt ?? p.createdAt,
      note: "Apólice fechada",
    });
  return {
    ...toPolicySummary(ctx, p),
    clientPhone: toLocal(p.user?.phone),
    farm: {
      areaHa: num0(p.farm?.declaredAreaHa),
      lat: num0(p.farm?.lat),
      lon: num0(p.farm?.lon),
    },
    pixel: p.farm?.pixelId ?? "n/d",
    premium: {
      total: kz(p.farmerShareKz) + kz(p.sponsorShareKz),
      farmer: kz(p.farmerShareKz),
      farmerPaid: p.status !== "PENDENTE_PAGAMENTO",
      sponsor: kz(p.sponsorShareKz),
      sponsorPaid: p.sponsorReceivableStatus === "RECEBIDO",
    },
    history,
  };
}

/** Lavra da apólice (o G4 e o O2 passam o id da apólice). */
async function farmOf(
  ctx: PortalCtx,
  id: string,
): Promise<{ farmId: string; policy: Raw | null }> {
  if (isUuid(id)) {
    const p = await ctx.be
      .get<Raw>(`/admin/policies/${id}`, ctx.token)
      .catch(() => null);
    return { farmId: p?.farm?.id ?? id, policy: p };
  }
  const uuid = await policyId(ctx, id);
  const p = await ctx.be.get<Raw>(`/admin/policies/${uuid}`, ctx.token);
  return { farmId: p.farm.id, policy: p };
}

export async function landUse(ctx: PortalCtx, id: string): Promise<LandUse> {
  const { farmId, policy: p } = await farmOf(ctx, id);
  const l = await ctx.be.get<Raw>(
    `/admin/land-use${q({ farm_id: farmId })}`,
    ctx.token,
  );
  const div = num(l.areaDivergencePct);
  return {
    policyId: p ? ctx.ids.label(p.id, p.policyNumber) : id,
    status: div === null ? "SEM_DADOS" : div > 30 ? "DIVERGE" : "COERENTE",
    declaredAreaHa: num0(l.declaredAreaHa),
    estimatedAreaHa: num(l.ggpenEstimatedAreaHa),
    declaredCrop: p?.farm?.declaredCrop ?? "",
    estimatedCrop: l.ggpenCropType ?? null,
    source: sourceName("GGPEN_TECH_AGRO"),
    note: ((l.warnings as string[]) ?? []).join(" ") || "Sem avisos.",
  };
}

export async function farmProfile(
  ctx: PortalCtx,
  id: string,
): Promise<FarmProfile> {
  const { farmId, policy: p } = await farmOf(ctx, id);
  const [f, lu] = await Promise.all([
    ctx.be.get<Raw>(`/admin/farm-profile${q({ farm_id: farmId })}`, ctx.token),
    landUse(ctx, id),
  ]);
  const baseline = num(f.ggpenNdviBaseline) ?? 0;
  const veg = ((f.vegetationHistory as Raw[]) ?? []).map((v) => ({
    season: v.season,
    ndviPeakAnomalyPct: baseline
      ? Math.round(((num0(v.ndvi) - baseline) / baseline) * 100)
      : 0,
  }));
  const cfg = p ? parseConfig(p.productVersion?.configJson) : null;
  const T = cfg?.triggerMm || null;
  const rain = (f.rainfallHistory as Raw[]) ?? [];
  const below = T ? rain.filter((r) => num0(r.rainfallMm) < T).length : 0;
  const ratio = rain.length ? below / rain.length : 0;
  return {
    policyId: lu.policyId,
    riskLevel: ratio >= 0.4 ? "ALTO" : ratio >= 0.2 ? "MEDIO" : "BAIXO",
    summary: `${f.municipality ?? ""} (${f.climateZone ?? "n/d"}), declive ${f.slopePct ?? "n/d"}%, vegetação ${String(
      f.ggpenNdviTier ?? "n/d",
    )
      .toLowerCase()
      .replace(/_/g, " ")}.`,
    vegetation: veg,
    seasonsBelowTrigger: { below, total: T ? rain.length : 0 },
    landUse: lu,
  };
}

/* ---------- Sinistros (G5) ---------- */

const RULE_LABEL: Record<string, string> = {
  "RN-31": "Dados da fonte verificados (SHA-256)",
  "RN-32": "Fonte de decisão pela hierarquia",
  "RN-33": "Dias válidos suficientes",
  "RN-36": "Fonte de confirmação dentro da tolerância",
  "RN-50": "Avaliação no fim da janela",
  "RN-51": "Sem sinistro duplicado",
  "RN-56": "Valor pela curva do produto",
  "RN-57": "Kz inteiros, arredondado por defeito",
  "RN-95": "Adiantamento garantido",
  "RN-96": "Recibo verificável",
};

function claimStatus(c: Raw): Claim["status"] {
  return clientClaimStatus(c);
}

function rainLabel(c: Raw): string {
  const a = num(c.decisionRainfallMm);
  const b = num(c.confirmationRainfallMm);
  const f = (v: number) => v.toFixed(1).replace(".", ",");
  if (a === null) return "n/d";
  return b !== null && Math.abs(a - b) >= 0.05
    ? `${f(a)} / ${f(b)}`
    : `${f(a)} mm`;
}

function toClaimSummary(ctx: PortalCtx, c: Raw): ClaimSummary {
  return {
    id: ctx.ids.label(c.id, null, "SN-"),
    policyId: c.policy
      ? ctx.ids.label(c.policy.id, c.policy.policyNumber)
      : ctx.ids.label(c.policyId),
    rainLabel: rainLabel(c),
    rule: (c.ruleCode ?? "RN-50") as RuleCode,
    amount:
      c.netPayableKz === null || c.netPayableKz === undefined
        ? null
        : kz(c.netPayableKz),
    status: claimStatus(c),
  };
}

export async function claims(
  ctx: PortalCtx,
  f: { status?: string; q?: string; page?: number },
): Promise<Page<ClaimSummary>> {
  const all = (await ctx.be.get<Raw[]>(await inCampaign(ctx, "/admin/claims"), ctx.token)).map((c) =>
    toClaimSummary(ctx, c),
  );
  const needle = (f.q ?? "").trim().toLowerCase();
  const items = all.filter(
    (c) =>
      (!f.status || c.status === f.status) &&
      (!needle || `${c.id} ${c.policyId}`.toLowerCase().includes(needle)),
  );
  const pageSize = 20;
  const page = Math.max(1, Number(f.page ?? 1));
  return {
    items: items.slice((page - 1) * pageSize, page * pageSize),
    total: items.length,
    page,
    pageSize,
  };
}

/** Sinistro completo a partir da linha do backend (com `policy` incluída). */
export function toClaim(ctx: PortalCtx, c: Raw, policyRow: Raw | null): Claim {
  const cfg = parseConfig(
    c.receiptJson?.windowConfig
      ? { windows: [c.receiptJson.windowConfig] }
      : policyRow?.productVersion?.configJson,
  );
  const calc: Raw = c.explanationJson?.calculation ?? c.calculation ?? {};
  const summary: string | undefined = c.explanationJson?.summary ?? c.summary;
  const obs: Raw = c.receiptJson?.observationsSummary ?? {};
  const capital = kz(c.receiptJson?.capitalKz ?? policyRow?.capitalKz);
  const T = cfg.triggerMm;
  const fmtMd = (md: string) => md.split("-").reverse().map(Number).join("/");
  const period = `${fmtMd(cfg.windowStart)}–${fmtMd(cfg.windowEnd)}`;
  const dry = cfg.exitMm < T;
  const ev = (
    code: string | null,
    rain: unknown,
    role: "PRINCIPAL" | "CONFIRMACAO",
  ) => {
    const r = num(rain);
    const activates = r !== null && (dry ? r < T : r > T);
    return {
      sourceId: code ?? "n/d",
      sourceName: sourceName(code),
      role,
      rainMm: r,
      period,
      validDays: { valid: num0(obs.validDays), total: num0(obs.totalDays) },
      version: obs.datasetVersion ?? "n/d",
      hash:
        role === "PRINCIPAL"
          ? (obs.rawFileSha256 ?? calc.datasetHash ?? "")
          : "",
      activates,
      payoutPct: role === "PRINCIPAL" ? num0(c.payoutPct) : 0,
      payout: role === "PRINCIPAL" ? kz(c.indemnityKz) : 0,
    };
  };
  const evidence = [
    ev(c.decisionSourceCode, c.decisionRainfallMm, "PRINCIPAL"),
  ];
  if (c.confirmationSourceCode)
    evidence.push(
      ev(c.confirmationSourceCode, c.confirmationRainfallMm, "CONFIRMACAO"),
    );
  const rules: string[] = calc.rules ?? c.receiptJson?.ruleCodesApplied ?? [];
  const timeline: TimelineEvent[] = [
    {
      at: c.evaluatedAt ?? c.createdAt,
      text: `Avaliação da janela: {status}`,
      rules: [c.ruleCode],
      status: claimStatus(c),
    },
  ];
  if (c.paymentOrder) {
    timeline.push({
      at: c.paymentOrder.updatedAt ?? c.paymentOrder.createdAt,
      text: `Ordem de pagamento ${c.paymentOrder.referenceCode ?? ""}: ${String(c.paymentOrder.status).toLowerCase()}`,
      rules: ["RN-70"],
    });
  }
  const pol = policyRow ?? c.policy;
  return {
    ...toClaimSummary(ctx, { ...c, policy: pol }),
    productVersion: versionLabel(
      c.receiptJson?.productVersion ?? pol?.productVersion?.version ?? 1,
    ),
    season: pol?.season,
    replay: c.campaignMode === "REPLAY",
    pixel: pol?.farm?.pixelId ?? "n/d",
    triggerMm: T,
    exitMm: cfg.exitMm,
    capital,
    curve: cfg.curve,
    curveSteps: cfg.curve === "ESCALOES" ? cfg.curveSteps : undefined,
    calculationDetail: calc.formula ? [String(calc.formula)] : undefined,
    summary,
    settlementPhase: c.settlementPhase,
    alreadyPaidAdvanceKz: kz(c.alreadyPaidAdvanceKz),
    receiptHash: c.receiptHash ?? undefined,
    receipt: c.receiptJson ?? undefined,
    paymentId: c.paymentOrder
      ? ctx.ids.label(c.paymentOrder.id, null, "PG-")
      : undefined,
    evidence,
    neighbour: c.neighbourStationId
      ? {
          station:
            REFERENCE_POINTS.find((p) => p.id === c.neighbourStationId)?.name ?? String(c.neighbourStationId),
          rainMm: num(c.neighbourRainfallMm),
          payoutPct: num(c.neighbourPayoutPct),
          quadrant: QUADRANT[c.basisRiskQuadrant] ?? null,
        }
      : undefined,
    checks: rules.map((r) => ({
      label: RULE_LABEL[r] ?? r,
      rule: r as RuleCode,
      ok: true,
    })),
    timeline,
  };
}

export async function claim(ctx: PortalCtx, id: string): Promise<Claim> {
  const uuid = await claimId(ctx, id);
  const [c, cmp] = await Promise.all([
    ctx.be.get<Raw>(`/admin/claims/${uuid}`, ctx.token),
    ctx.be.get<Raw>("/admin/sources/comparison", ctx.token).catch(() => null),
  ]);
  return {
    ...toClaim(ctx, c, c.policy ?? null),
    conflictDeltaMm: num(cmp?.toleranceDeltaMm) ?? undefined,
  };
}

export async function runEvaluation(
  ctx: PortalCtx,
  b: { season: string },
): Promise<{ claimId: string; duplicate: boolean }> {
  const r = await ctx.be.post<Raw>(
    "/admin/evaluations/run",
    { season: b.season },
    ctx.token,
  );
  const first = ((r.claims as Raw[]) ?? [])[0];
  return {
    claimId: first?.id ? ctx.ids.label(first.id, null, "SN-") : "",
    duplicate: num0(r.duplicatesRejected) > 0 && !first,
  };
}

/** Decisão 197: Q1..Q4 do backend (estação vizinha) para os quadrantes do front. «Perda» = a vizinha pagaria. */
const QUADRANT: Record<string, Quadrant> = {
  Q1: "PAGA_COM_PERDA",
  Q2: "NAO_PAGA_COM_PERDA",
  Q3: "PAGA_SEM_PERDA",
  Q4: "NAO_PAGA_SEM_PERDA",
};
const WINDOW_LABEL: Record<string, string> = {
  MILHO_NOV_MAR: "Milho",
  BATATA_NOV_FEV: "Batata-doce",
  FEIJAO1_OUT_DEZ: "Feijão, 1.ª época",
  FEIJAO2_FEV_ABR: "Feijão, 2.ª época",
  CHEIAS_MAR_ABR: "Mandioca, banana e citrinos",
};
const qCounts = (x: Raw = {}): Record<Quadrant, number> => ({
  PAGA_COM_PERDA: num0(x.Q1),
  NAO_PAGA_COM_PERDA: num0(x.Q2),
  PAGA_SEM_PERDA: num0(x.Q3),
  NAO_PAGA_SEM_PERDA: num0(x.Q4),
});

export function toQuadrantPair(p: Raw, i: number): QuadrantPair {
  return {
    id: `${p.reference?.pixelId ?? i}:${p.neighbour?.pixelId ?? ""}:${p.windowId ?? ""}`,
    province: String(p.province ?? ""),
    windowLabel: WINDOW_LABEL[p.windowId] ?? String(p.windowId ?? ""),
    direction: p.direction === "EXCESSO" || p.direction === "AMBOS" ? p.direction : "SECA",
    reference: String(p.reference?.stationName ?? "n/d"),
    neighbour: String(p.neighbour?.stationName ?? "n/d"),
    distanceKm: num(p.neighbour?.distanceKm),
    total: num0(p.totalSeasons),
    counts: qCounts(p.quadrants),
    agreementPct: num(p.agreementPct),
    missedLossRatePct: num(p.missedLossRatePct),
    seasons: ((p.seasons as Raw[]) ?? []).map((s) => ({
      season: String(s.season),
      referenceMm: num(s.referenceRainfallMm),
      neighbourMm: num(s.neighbourRainfallMm),
      referencePct: num0(s.referencePayoutPct),
      neighbourPct: num0(s.neighbourPayoutPct),
      quadrant: QUADRANT[s.quadrant] ?? "NAO_PAGA_SEM_PERDA",
    })),
  };
}

export async function quadrants(
  ctx: PortalCtx,
  f: { product_id?: string; season?: string },
): Promise<QuadrantsReport> {
  const r = await ctx.be.get<Raw>(
    `/admin/quadrants${q({ product_id: f.product_id && isUuid(f.product_id) ? f.product_id : undefined, season: f.season })}`,
    ctx.token,
  );
  const pairs = ((r.pairs as Raw[]) ?? []).map(toQuadrantPair);
  return {
    status: r.status,
    method: r.method ? { label: String(r.method.label ?? ""), limitation: String(r.method.limitation ?? "") } : undefined,
    pairs,
    productId: r.productId ?? "",
    pixelName: r.reference?.stationName ?? "n/d",
    lossThresholdPct: 0,
    counts: r.quadrants
      ? qCounts(r.quadrants)
      : {
          PAGA_COM_PERDA: num0(r.truePositive),
          PAGA_SEM_PERDA: num0(r.falsePositive),
          NAO_PAGA_COM_PERDA: num0(r.falseNegative),
          NAO_PAGA_SEM_PERDA: num0(r.trueNegative),
        },
    seasons: [],
    note: `${num0(r.totalSeasons)} épocas comparadas (${r.ruleCode ?? "RN-88"}).`,
  };
}

export async function secondOpinion(
  ctx: PortalCtx,
  f: { claim_id?: string },
): Promise<SecondOpinionFlag[]> {
  const cid = f.claim_id
    ? await claimId(ctx, f.claim_id).catch(() => null)
    : null;
  if (f.claim_id && !cid) return [];
  const list = await ctx.be.get<Raw[]>(
    `/admin/second-opinion/flags${q({ claim_id: cid ?? undefined })}`,
    ctx.token,
  );
  return list.map((x) => {
    const unc = num0(x.uncertaintyPct);
    return {
      claimId: x.claimId ? ctx.ids.label(x.claimId, null, "SN-") : "",
      rule: (x.ruleCode ?? "RN-85") as RuleCode,
      k: num0(x.thresholdK),
      n: num0(x.totalIndicators),
      contributing: ((x.triggeredIndicators as Raw[]) ?? []).map((t) =>
        String(t.id ?? t.key ?? t).replace(/^GGPEN_/, ""),
      ) as SecondOpinionFlag["contributing"],
      uncertainty: {
        level: unc >= 30 ? "ALTA" : unc >= 15 ? "MEDIA" : "BAIXA",
        text: `Incerteza de ${String(x.uncertaintyPct ?? "0").replace(".", ",")}%.`,
      },
      suggestion: `${num0(x.stressCount)} de ${num0(x.totalIndicators)} indicadores em stress: rever as evidências. A IA nunca altera o valor.`,
    };
  });
}

export async function indicators(ctx: PortalCtx): Promise<EvidenceIndicator[]> {
  const r = await ctx.be.get<Raw>("/admin/indicators", ctx.token);
  return ((r.indicators as Raw[]) ?? []).map((i) => ({
    key: String(i.id ?? "")
      .replace(/^GGPEN_/, "")
      .replace(/_/g, "") as EvidenceIndicator["key"],
    label: i.name ?? i.id,
    value: "n/d",
    normal:
      `${i.operator ?? ""} ${i.threshold ?? ""} ${i.unit === "index" ? "" : (i.unit ?? "")}`.trim(),
    stress: false,
    hint: `Fonte: ${sourceName(i.source)}. Só evidência, nunca é gatilho.`,
  }));
}

/* ---------- Pagamentos (G6) ---------- */

function toPayment(
  ctx: PortalCtx,
  p: Raw,
  names: Map<string, string>,
): Payment {
  return {
    id: ctx.ids.label(p.id, null, "PG-"),
    claimId: ctx.ids.label(p.claimId, null, "SN-"),
    clientName: names.get(p.policyId) ?? names.get(p.policy?.userId) ?? "n/d",
    amount: kz(p.amountKz),
    status: p.status as PaymentStatus,
    attempts: num0(p.attemptCount),
    maxAttempts: 3,
    reference: p.referenceCode ?? null,
    failureReason: p.lastError ?? undefined,
  };
}

async function clientNames(ctx: PortalCtx) {
  const m = new Map<string, string>();
  for (const p of await ctx.be
    .get<Raw[]>(await inCampaign(ctx, "/admin/policies"), ctx.token)
    .catch(() => [] as Raw[])) {
    if (p.user?.name) {
      m.set(p.id, p.user.name);
      m.set(p.user.id, p.user.name);
    }
  }
  return m;
}

export async function payments(
  ctx: PortalCtx,
  f: { status?: string; q?: string },
): Promise<Payment[]> {
  const [all, names, camp] = await Promise.all([
    ctx.be.get<Raw[]>("/admin/payments", ctx.token),
    clientNames(ctx),
    campaign(ctx),
  ]);
  // A rota não filtra por campanha: o front mostra só os da campanha em vista (decisão 154).
  const list = all.filter((p) => !p.policy?.campaignMode || p.policy.campaignMode === camp.mode);
  // Apólices de repetição (REPLAY) não vêm na carteira: o nome vem do detalhe da apólice.
  const missing = [
    ...new Set(
      list.map((p) => p.policyId as string).filter((id) => !names.has(id)),
    ),
  ];
  await Promise.all(
    missing.map(async (id) => {
      const p = await ctx.be
        .get<Raw>(`/admin/policies/${id}`, ctx.token)
        .catch(() => null);
      if (p?.user?.name) names.set(id, p.user.name);
    }),
  );
  const needle = (f.q ?? "").trim().toLowerCase();
  return list
    .map((p) => toPayment(ctx, p, names))
    .filter(
      (p) =>
        (!f.status || p.status === f.status) &&
        (!needle ||
          `${p.id} ${p.claimId} ${p.clientName}`
            .toLowerCase()
            .includes(needle)),
    );
}

export async function retryPayment(
  ctx: PortalCtx,
  id: string,
): Promise<Payment> {
  const uuid = await paymentId(ctx, id);
  const [p, names] = await Promise.all([
    ctx.be.post<Raw>(`/admin/payments/${uuid}/retry`, {}, ctx.token),
    clientNames(ctx),
  ]);
  return toPayment(ctx, p, names);
}

/* ---------- Fontes (G7) ---------- */

const SOURCE_ROLE: Record<string, DataSource["role"]> = {
  ANCHOR: "PRINCIPAL",
  DECISION: "PRINCIPAL",
  CONFIRMATION: "CONFIRMACAO",
  EVIDENCE: "REFERENCIA",
};
const TIER: Record<string, SourceTier> = {
  ANCHOR: "ANCORA",
  DECISION: "COMBINADA",
  CONFIRMATION: "CONFIRMACAO",
  EVIDENCE: "EVIDENCIA",
};
const sourceStatus = (s: Raw): SourceStatus =>
  !s.available || !s.isActive
    ? "INDISPONIVEL"
    : s.degraded
      ? "ATRASADO"
      : "EM_DIA";

const JOB_STATUS = new Set(["OK", "FALHOU", "SEM_DADOS", "NUNCA"]);

/** Tarefas automáticas do backend (decisão 180): recolha da chuva, qualidade, avaliação, pagamentos, previsão. */
export async function jobs(ctx: PortalCtx): Promise<AutomationJob[]> {
  return (await ctx.be.get<Raw[]>("/admin/jobs", ctx.token)).map((j) => ({
    code: String(j.code),
    label: String(j.label ?? j.code),
    description: j.description ?? undefined,
    schedule: String(j.schedule ?? ""),
    lastRunAt: j.lastRunAt ?? undefined,
    lastStatus: JOB_STATUS.has(j.lastStatus) ? j.lastStatus : j.lastRunAt ? "OK" : "NUNCA",
    lastMessage: j.lastMessage ?? undefined,
    nextRunAt: j.nextRunAt ?? undefined,
  }));
}

/** Corre uma tarefa automática já (só o Gestor, no backend). Devolve o estado depois da corrida. */
export async function runJob(ctx: PortalCtx, code: string): Promise<AutomationJob> {
  const r = await ctx.be.post<Raw>(`/admin/jobs/${encodeURIComponent(code)}/run`, {}, ctx.token);
  const [job] = await jobs(ctx).then((all) => all.filter((j) => j.code === code));
  return job ?? { code, label: String(r?.label ?? code), schedule: "", lastStatus: "OK" };
}

export async function sources(ctx: PortalCtx): Promise<DataSource[]> {
  return (await ctx.be.get<Raw[]>("/admin/sources", ctx.token)).map((s) => ({
    id: s.code,
    name: s.name,
    role: SOURCE_ROLE[s.role] ?? "REFERENCIA",
    description: `Prioridade ${s.priority}. Espera ${s.waitDaysParam ?? 0} dias pelos dados.`,
    status: sourceStatus(s),
    lastIngestAt: s.lastIngestedAt ?? undefined,
    delayDays: num(s.waitDaysParam) ?? undefined,
    note: s.licenseNote ?? "",
  }));
}

export async function hierarchy(ctx: PortalCtx): Promise<SourceHierarchy> {
  const list = await ctx.be.get<Raw[]>("/admin/sources/hierarchy", ctx.token);
  const decision =
    list.find((s) => s.code === DECISION_SOURCE) ??
    list.find((s) => s.role === "DECISION");
  return {
    decision: {
      decided: Boolean(decision?.available),
      sourceName: sourceName(decision?.code),
      note: decision?.available
        ? "A fonte combinada nacional decide; a confirmação vem do ERA5-Land."
        : "A fonte de decisão não está disponível.",
    },
    tiers: list.map((s) => ({
      tier: TIER[s.role] ?? "EVIDENCIA",
      sourceId: s.code,
      name: s.name,
      what: s.ruleCode
        ? `${s.ruleCode} · prioridade ${s.rank ?? s.priority}`
        : `Prioridade ${s.rank ?? s.priority}`,
      status: sourceStatus(s),
      note: s.licenseNote ?? "",
    })),
    independenceNote: `A confirmação (${sourceName(CONFIRMATION_SOURCE)}) é independente das fontes que decidem. As séries brutas do INAMET não são expostas.`,
  };
}

export async function comparison(
  ctx: PortalCtx,
): Promise<SourceComparisonPoint[]> {
  const r = await ctx.be.get<Raw>("/admin/sources/comparison", ctx.token);
  return ((r.conflicts as Raw[]) ?? []).map((c) => ({
    season: c.season,
    principalMm: mm1(c.decisionRainfallMm),
    confirmationMm: mm1(c.confirmationQmRainfallMm),
    conflict: true,
  }));
}

export async function observations(
  ctx: PortalCtx,
  f: { source?: string; from?: string; to?: string; pixel?: string },
): Promise<Observation[]> {
  const list = await ctx.be.get<Raw[]>(
    `/admin/observations${q({ sourceCode: f.source, from: f.from, to: f.to, pixelId: f.pixel })}`,
    ctx.token,
  );
  // Uma leitura por dia, fonte e píxel: a repetição pode gravar a mesma leitura mais de uma vez (fica a última).
  const unique = new Map<string, Raw>();
  for (const o of list)
    unique.set(
      `${o.observedDate}|${o.sourceCode}|${o.pixelId ?? o.stationId}`,
      o,
    );
  return [...unique.values()]
    .filter(
      (o) =>
        (!f.source || o.sourceCode === f.source) &&
        (!f.pixel || o.pixelId === f.pixel),
    )
    .map((o) => ({
      date: o.observedDate,
      sourceId: o.sourceCode,
      sourceName: sourceName(o.sourceCode),
      pixel: o.pixelId ?? o.stationId ?? "n/d",
      mm: mm1(o.valueDecimal),
      version: o.datasetVersion ?? "n/d",
      batchHash: o.rawFileSha256 ?? "",
      valid: o.qualityFlag !== "INVALID",
    }));
}

export async function ingest(
  ctx: PortalCtx,
  b: { sourceId: string; from: string; to: string },
): Promise<{ accepted: boolean }> {
  await ctx.be.post<Raw>(
    "/admin/observations/ingest",
    { sourceCode: b.sourceId },
    ctx.token,
  );
  return { accepted: true };
}

/* ---------- Painel (G2) ---------- */

export async function dashboard(ctx: PortalCtx): Promise<Dashboard> {
  const camp = await campaign(ctx);
  const [d, pols, claimsRaw, paysAll, cat] = await Promise.all([
    ctx.be.get<Raw>(await inCampaign(ctx, "/admin/dashboard"), ctx.token),
    ctx.be.get<Raw[]>(await inCampaign(ctx, "/admin/policies"), ctx.token).catch(() => [] as Raw[]),
    ctx.be.get<Raw[]>(await inCampaign(ctx, "/admin/claims"), ctx.token).catch(() => [] as Raw[]),
    ctx.be.get<Raw[]>("/admin/payments", ctx.token).catch(() => [] as Raw[]),
    ctx.catalog().catch(() => [] as Raw[]),
  ]);
  const pays = paysAll.filter((p) => !p.policy?.campaignMode || p.policy.campaignMode === camp.mode);
  const active = pols.filter((p) => p.status === "ACTIVA");
  // Municípios da cobertura activa a zero, mais qualquer outro que apareça nas apólices (decisão 174).
  const byMunicipio: Record<Municipio, number> = Object.fromEntries([...new Set(ACTIVE_REGIONS.map((r) => r.municipio))].map((m) => [m, 0]));
  for (const p of active) {
    const m = municipio(p.farm?.municipality);
    byMunicipio[m] = (byMunicipio[m] ?? 0) + 1;
  }
  const pilot = cat.find((p) => p.isPilot) ?? cat[0];
  const latest =
    ((pilot?.versions as Raw[]) ?? []).find(
      (v) => v.id === pilot?.latestVersionId,
    ) ?? (pilot?.versions as Raw[])?.[0];
  const cfg = parseConfig(latest?.configJson);
  const premiums = num0(d.totalPremiumsKz);
  const paid = num0(d.totalIndemnityKz);
  const statuses: PaymentStatus[] = [
    "CONFIRMADO",
    "ENVIADO",
    "PENDENTE",
    "FALHADO",
  ];
  const failed = pays.filter((p) => p.status === "FALHADO");
  const attention: DashboardAlert[] = [];
  if (num0(d.openExceptionsCount) > 0)
    attention.push({
      kind: "EXCEPCOES",
      title: `${d.openExceptionsCount} casos por decidir`,
      detail: "Na fila do Operador.",
      rule: "RN-80",
      href: "/operador",
    });
  if (failed.length)
    attention.push({
      kind: "PAGAMENTOS",
      title: `${failed.length} pagamentos falhados`,
      detail: "Ver e repetir em Pagamentos.",
      rule: "RN-71",
      href: "/gestor/pagamentos",
    });
  const seasons = [...new Set(pols.map((p) => p.season as string))].sort();
  return {
    headline: `${plural(num0(d.activePoliciesCount), "apólice activa", "apólices activas")}, ${plural(num0(d.claimsCount), "sinistro avaliado", "sinistros avaliados")}.`,
    season: camp.season ?? seasons.at(-1) ?? "n/d",
    campaign: camp,
    productVersion: versionLabel(latest?.version ?? 1),
    activePolicies: { total: num0(d.activePoliciesCount), byMunicipio },
    exposedCapital: kz(d.exposedCapitalKz),
    maxPerEvent: kz(d.exposedCapitalKz),
    premiums: {
      total: kz(premiums),
      farmers: kz(d.farmerPremiumsKz),
      sponsorReceivable: kz(d.sponsorReceivablesKz),
    },
    payouts: {
      total: kz(paid),
      approved: num0(d.approvedClaimsCount),
      lossRatioPct: premiums ? Math.round((paid / premiums) * 1000) / 10 : 0,
    },
    triggerMm: cfg.triggerMm,
    exitMm: cfg.exitMm,
    pctTiers: cfg.pctTiers,
    rainSeries: [],
    attention,
    paymentsByStatus: statuses.map((s) => ({
      status: s,
      count: pays.filter((p) => p.status === s).length,
      amount: pays
        .filter((p) => p.status === s)
        .reduce((a, p) => a + kz(p.amountKz), 0),
    })),
    recentClaims: claimsRaw.slice(0, 5).map((c) => toClaimSummary(ctx, c)),
  };
}

/* ---------- Carteira em stress (G10) ---------- */

export async function stress(
  ctx: PortalCtx,
  f: { product_id?: string },
): Promise<PortfolioStress> {
  const r = await ctx.be.get<Raw>(
    `/admin/portfolio/stress${q({ product_id: f.product_id && isUuid(f.product_id) ? f.product_id : undefined })}`,
    ctx.token,
  );
  const total = kz(r.totalPremiumsKz);
  const farmers = kz(r.farmerPremiumsKz);
  return {
    productId: r.productId ?? "",
    exposedCapital: kz(r.exposedCapitalKz),
    premiums: { total, farmers, sponsor: Math.max(0, total - farmers) },
    retentionPct: 0,
    scenarios: [
      {
        id: "PIOR_ANO",
        label: "Pior ano da série",
        season: r.worstSeason ?? "n/d",
        rainMm: 0,
        payout: kz(r.worstYearLossKz),
        lossRatioWithSubsidyPct: num0(r.lossRatioWithSubsidy),
        lossRatioWithoutSubsidyPct: num0(r.lossRatioWithoutSubsidy),
        reinsuranceNeeded: kz(r.reinsuranceCededKz),
      },
    ],
    note: `Pior época ${r.worstSeason ?? "n/d"}: paga ${String(r.worstYearPayoutPct ?? "0").replace(".", ",")}% do capital (${r.ruleCode ?? "RN-92"}).`,
  };
}

/* ---------- Auditoria (G8) ---------- */

const ENTITY: Record<string, AuditEntity> = {
  Policy: "APOLICE",
  Claim: "SINISTRO",
  PaymentOrder: "PAGAMENTO",
  Product: "PRODUTO",
  ProductVersion: "PRODUTO",
  ExceptionCase: "DECISAO_OPERADOR",
};

export async function audit(
  ctx: PortalCtx,
  f: { entity?: string; id?: string; from?: string; to?: string },
): Promise<AuditEntry[]> {
  const list = await ctx.be.get<Raw[]>("/admin/audit", ctx.token);
  return list
    .map((a) => ({
      at: a.createdAt,
      actor:
        a.actorRole === "SYSTEM"
          ? "sistema"
          : String(a.actorRole ?? "").toLowerCase(),
      operation: a.action,
      entity: (ENTITY[a.entityType] ?? a.entityType) as AuditEntity,
      entityId: ctx.ids.label(a.entityId, null),
      rule: (a.ruleCode ?? undefined) as RuleCode | undefined,
      hash: a.entryHash,
      prevHash: a.prevHash,
    }))
    .filter(
      (a) =>
        (!f.entity || a.entity === f.entity) &&
        (!f.id || a.entityId.includes(f.id)) &&
        (!f.from || a.at >= f.from) &&
        (!f.to || a.at.slice(0, 10) <= f.to),
    )
    .reverse();
}

export async function auditVerify(ctx: PortalCtx): Promise<AuditVerifyResult> {
  const r = await ctx.be.get<Raw>("/admin/audit/verify", ctx.token);
  return {
    ok: Boolean(r.valid),
    checked: num0(r.totalEntries),
    since: r.since ?? new Date().toISOString(),
  };
}

/* ---------- Operador (O1–O2) ---------- */

function evidenceText(e: Raw): string {
  const ev: Raw = e.evidenceJson ?? {};
  if (typeof ev.summary === "string") return ev.summary;
  if (typeof ev.description === "string") return ev.description;
  if (typeof ev.message === "string") return ev.message;
  const c = e.claim;
  if (c) {
    const a = num(c.decisionRainfallMm);
    const b = num(c.confirmationRainfallMm);
    if (a !== null)
      return `${sourceName(c.decisionSourceCode)} ${a} mm${b !== null ? ` · ${sourceName(c.confirmationSourceCode)} ${b} mm` : ""}`;
  }
  return "Ver evidências do caso.";
}

function toCase(ctx: PortalCtx, e: Raw): ExceptionCase {
  return {
    id: ctx.ids.label(e.id, null, "EX-"),
    reason: e.reason,
    policyLabel: e.policy?.policyNumber
      ? ctx.ids.label(e.policy.id, e.policy.policyNumber)
      : "n/d",
    evidence: evidenceText(e),
    openedAt: e.createdAt,
    dueAt:
      e.deadlineAt ?? new Date(Date.parse(e.createdAt) + 5 * DAY).toISOString(),
    readOnly: e.reason === "LIMITE_CARTEIRA",
    ...(e.reason === "RISCO_DE_BASE" ? { basisRisk: toBasisRisk(e.evidenceJson ?? {}) } : {}),
  };
}

/** Decisão 197: evidência do RISCO_DE_BASE (estação de referência e vizinha), vinda do backend. */
function toBasisRisk(ev: Raw): BasisRiskEvidence {
  const ref = REFERENCE_POINTS.find((s) => s.id === ev.referenceStationId);
  return {
    referenceStation: ref?.name ?? String(ev.referenceStationName ?? ev.referenceStationId ?? "estação de referência"),
    referenceMm: num(ev.decisionRainfallMm),
    referencePct: num(ev.decisionPayoutPct),
    neighbourStation:
      REFERENCE_POINTS.find((s) => s.id === ev.neighbourStationId)?.name ??
      String(ev.neighbourStationName ?? ev.neighbourStationId ?? "estação vizinha"),
    neighbourDistanceKm: num(ev.neighbourDistanceKm),
    neighbourMm: num(ev.neighbourRainfallMm),
    neighbourPct: num(ev.neighbourPayoutPct),
    season: typeof ev.season === "string" ? ev.season : null,
  };
}

const OPEN = new Set(["ABERTA", "AGUARDANDO_DADOS"]);

export async function exceptions(
  ctx: PortalCtx,
  f: { reason?: string },
): Promise<ExceptionCase[]> {
  const list = await ctx.be.get<Raw[]>(
    `/ops/exceptions${q({ reason: f.reason })}`,
    ctx.token,
  );
  return list.filter((e) => OPEN.has(e.status)).map((e) => toCase(ctx, e));
}

export async function exception(
  ctx: PortalCtx,
  id: string,
): Promise<ExceptionDetail> {
  const uuid = await exceptionId(ctx, id);
  const e = await ctx.be.get<Raw>(`/ops/exceptions/${uuid}`, ctx.token);
  const claimRow: Raw = e.claim ?? {
    id: e.claimId ?? e.id,
    policyId: e.policyId,
    status: "EM_ANALISE",
    ruleCode: "RN-80",
    netPayableKz: null,
    createdAt: e.createdAt,
  };
  return { ...toCase(ctx, e), claim: toClaim(ctx, claimRow, e.policy ?? null) };
}

export async function decide(
  ctx: PortalCtx,
  id: string,
  b: DecisionRequest,
): Promise<{ ok: true }> {
  const uuid = await exceptionId(ctx, id);
  await ctx.be.post<Raw>(
    `/ops/exceptions/${uuid}/decision`,
    {
      decision: b.decision,
      chosenSourceCode: b.sourceId,
      justification: b.justification,
      deadlineAt: b.waitUntil,
      ...(b.clientReply ? { clientReply: b.clientReply } : {}),
    },
    ctx.token,
  );
  return { ok: true };
}

/* ---------- Demonstração (G9) ---------- */

const toClock = (c: Raw): DemoClock => ({
  simulated: c.now,
  real: new Date().toISOString(),
});

export async function clock(ctx: PortalCtx): Promise<DemoClock> {
  return toClock(await ctx.be.get<Raw>("/demo/clock", ctx.token));
}

export async function setClock(
  ctx: PortalCtx,
  b: { date?: string; advance?: "DECADA" | "MES" },
): Promise<DemoClock> {
  const body: Raw = { mode: "SIMULATED" };
  if (b.date)
    body.isoDate = b.date.length === 10 ? `${b.date}T10:00:00Z` : b.date;
  if (b.advance) body.advanceDays = b.advance === "DECADA" ? 10 : 30;
  return toClock(await ctx.be.post<Raw>("/demo/clock", body, ctx.token));
}

function toReplay(r: Raw): ReplayStatus {
  const dek = num(r.dekadIndex) ?? num(r.currentDekad) ?? 0;
  return {
    season: r.replaySeason ?? r.season ?? null,
    decade: dek,
    totalDecades: 12,
    rainMm: mm1(r.accumulatedMm),
  };
}

export async function replayStatus(ctx: PortalCtx): Promise<ReplayStatus> {
  const r = await ctx.be.get<Raw>("/demo/replay/status", ctx.token);
  // A repetição corre de uma vez no backend: sem repetição activa mostra a época vazia.
  return r.replayActive || r.replaySeason
    ? toReplay(r)
    : { season: null, decade: 0, totalDecades: 12, rainMm: 0 };
}

export async function startReplay(
  ctx: PortalCtx,
  b: { season: string },
): Promise<ReplayStatus> {
  return toReplay(
    await ctx.be.post<Raw>("/demo/replay", { season: b.season }, ctx.token),
  );
}

export async function injectFailure(
  ctx: PortalCtx,
  b: { kind: FailureKind },
): Promise<{ caseId: string }> {
  const type = b.kind === "CONFLITO" ? "CONFLITO_FONTES" : b.kind;
  await ctx.be.post<Raw>("/demo/failures", { type }, ctx.token);
  return { caseId: "" };
}

/** G9 · SMS simulados, do mais recente para o mais antigo (só os 20 últimos). */
export async function smsOutbox(ctx: PortalCtx): Promise<DemoSms[]> {
  const list = await ctx.be.get<Raw[]>("/demo/sms-outbox", ctx.token);
  return list
    .filter((m) => m.channel === "SMS")
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
    .slice(0, 20)
    .map((m) => ({
      id: m.id,
      phone: toLocal(m.phoneNumber),
      kind: m.messageType ?? "SMS",
      text: m.summaryText ?? "",
      code: m.payloadJson?.code ?? m.payloadJson?.otp ?? undefined,
      createdAt: m.createdAt,
    }));
}

export async function reset(
  ctx: PortalCtx,
): Promise<{ ok: true; clock: DemoClock }> {
  await ctx.be.post<Raw>("/demo/reset", {}, ctx.token);
  return { ok: true, clock: await clock(ctx) };
}

/* ---------- G11 · Novidades do Início (decisão 138) ---------- */

function toAdminAnnouncement(a: Raw): AdminAnnouncement {
  return {
    ...toAnnouncement(a),
    isActive: Boolean(a.isActive),
    startsAt: a.startsAt ?? null,
    endsAt: a.endsAt ?? null,
    sortOrder: Number(a.sortOrder ?? 0),
    updatedAt: a.updatedAt,
  };
}

export async function adminAnnouncements(ctx: PortalCtx): Promise<AdminAnnouncement[]> {
  return (await ctx.be.get<Raw[]>("/admin/announcements", ctx.token)).map(toAdminAnnouncement);
}

export async function createAnnouncement(ctx: PortalCtx, b: AnnouncementInput): Promise<AdminAnnouncement> {
  return toAdminAnnouncement(await ctx.be.post<Raw>("/admin/announcements", b, ctx.token));
}

export async function updateAnnouncement(ctx: PortalCtx, id: string, b: Partial<AnnouncementInput>): Promise<AdminAnnouncement> {
  return toAdminAnnouncement(await ctx.be.patch<Raw>(`/admin/announcements/${encodeURIComponent(id)}`, b, ctx.token));
}

export async function deleteAnnouncement(ctx: PortalCtx, id: string): Promise<{ deleted: boolean }> {
  return ctx.be.del<{ deleted: boolean }>(`/admin/announcements/${encodeURIComponent(id)}`, ctx.token);
}


/**
 * G2 (decisão 193): chuva das estações por província. O backend devolve
 * `{ sourceCode, license, provinces: [{ key, stations: [{ name, annual: [{ year, mm, valid }], monthlyMean: [{ month, mm }] }] }] }`,
 * com `mm` em texto ("1088.7") ou null quando faltam mais de 10% dos dias. Aqui vira linhas por ano e por mês para os gráficos.
 */
export async function stationPrecipitation(ctx: PortalCtx, province: string): Promise<StationPrecipitation> {
  const raw = await ctx.be.get<Raw>(`/admin/stations/precipitation${q({ province })}`, ctx.token);
  const prov = ((raw.provinces as Raw[]) ?? []).find((p) => p?.key === province) ?? ((raw.provinces as Raw[]) ?? [])[0];
  const list = ((prov?.stations as Raw[]) ?? []).filter((s) => typeof s?.name === "string");
  const stations = list.map((s) => s.name as string);
  const years = [...new Set(list.flatMap((s) => ((s.annual as Raw[]) ?? []).map((a) => num0(a.year))))].sort((a, b) => a - b);
  const annual = years.map((Year) => {
    const row: StationAnnualRow = { Year };
    for (const s of list) {
      const a = ((s.annual as Raw[]) ?? []).find((x) => num0(x.year) === Year);
      row[s.name as string] = a && a.valid !== false ? num(a.mm) : null;
    }
    return row;
  });
  const monthly = Array.from({ length: 12 }, (_, i) => {
    const row: StationMonthlyRow = { Month: i + 1 };
    for (const s of list) row[s.name as string] = num(((s.monthlyMean as Raw[]) ?? []).find((m) => num0(m.month) === i + 1)?.mm);
    return row;
  });
  const source = [raw.sourceCode, raw.datasetVersion].filter(Boolean).join(" · ") || "INAMET";
  return { province: province as StationPrecipitation["province"], stations, annual, monthly, source };
}
