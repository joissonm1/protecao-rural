/**
 * Cliente (agricultor) C1–C8, USSD e SMS: rotas do contrato do front → backend real.
 * Cada função recebe o corpo/params do front e devolve exactamente o tipo de `src/types/cliente.ts`,
 * para os ecrãs (web e app) não mudarem.
 */
import type {
  AcceptQuoteRequest,
  SubscriptionStatus,
  OfficialPdfLink,
  ActiveProduct,
  ClaimStatus,
  ClientClaim,
  ClientNotification,
  ClientPolicy,
  Complaint,
  CropOption,
  ComplaintRequest,
  Farm,
  Farmer,
  FarmerSession,
  FarmInput,
  NotificationKind,
  OtpRequest,
  OtpRequestResponse,
  OtpVerifyRequest,
  PayoutRow,
  PlainExplanation,
  PremiumBreakdown,
  PremiumPayment,
  PremiumPaymentRequest,
  Quote,
  QuoteRequest,
  RainDekad,
  RainIndex,
  ReceiptCheck,
  RegisterRequest,
  SeverityLevel,
  SmsMessage,
  Terms,
  UssdRequest,
  Announcement,
  AnnouncementImageKey,
  UpdateProfileRequest,
} from "../../../types";
import { ANNOUNCEMENT_IMAGE_KEYS } from "../../../types/cliente";
import {
  COVERAGE_REGIONS,
  COVERAGE_TEXT,
  SOON_TEXT,
  provinciaOf,
  referencePointName,
  regionAt,
} from "../../geo/coverage";
import { ownershipBody } from "../../kyc/ownership";
import { GatewayError, type Backend } from "./http";
import {
  parseConfig,
  versionLabel,
  type ParsedConfig,
  type Raw,
} from "./product";
import {
  CONFIRMATION_SOURCE,
  DECISION_SOURCE,
  IdMap,
  campaignDates,
  jwtExpiry,
  kz,
  maskDocument,
  mm1,
  municipio,
  num,
  seasonDates,
  sourceName,
  toE164,
  toLocal,
} from "./util";

export interface Ctx {
  be: Backend;
  ids: IdMap;
  token: string | null;
  catalog: () => Promise<Raw[]>;
  /** Avisos já lidos (o backend ainda não guarda o «lido»): só neste aparelho. */
  readNotices: Set<string>;
  /** Guarda os avisos lidos (o backend não tem rota para isso); sem armazenamento, ficam só em memória. */
  saveRead?: () => void;
  /**
   * Gateway USSD da NOSSA (Express, callback `POST /ussd` ao estilo Africa's Talking; decisão 172). Quando existe,
   * o simulador fala com ele em vez da rota `/ussd` do backend. Na web é o rewrite `/ussd-gw` do Next (sem CORS).
   */
  ussd?: { url: string; fetch: typeof fetch };
}

const DAY = 24 * 3600 * 1000;

/* ---------- Catálogo e configuração ---------- */

/** Configuração por id da versão do produto (do catálogo público). */
export async function versionConfig(
  ctx: Ctx,
  productVersionId: string,
): Promise<{ cfg: ParsedConfig; product: Raw; version: Raw } | null> {
  for (const product of await ctx.catalog()) {
    for (const version of (product.versions as Raw[]) ?? []) {
      if (version.id === productVersionId)
        return { cfg: parseConfig(version.configJson), product, version };
    }
  }
  return null;
}

/* ---------- C1 · Registo e OTP ---------- */

export function toFarmer(u: Raw): Farmer {
  return {
    id: u.id,
    name: u.name,
    phone: toLocal(u.phone),
    documentMasked: maskDocument(u.documentId),
    createdAt: u.createdAt,
  };
}

export async function register(ctx: Ctx, b: RegisterRequest): Promise<Farmer> {
  const r = await ctx.be.post<Raw>("/auth/register", {
    name: b.name,
    phone: toE164(b.phone),
    documentId: b.documentId,
  });
  return toFarmer(r.user);
}

/** O backend não devolve um id de pedido: o telefone serve de chave da verificação. */
export async function requestOtp(
  ctx: Ctx,
  b: OtpRequest,
): Promise<OtpRequestResponse> {
  const r = await ctx.be.post<Raw>("/auth/otp/request", {
    phone: toE164(b.phone),
  });
  return {
    requestId: toE164(b.phone),
    expiresAt: r.expiresAt,
    resendInSec: 60,
    attemptsLeft: 3,
  };
}

export async function verifyOtp(
  ctx: Ctx,
  b: OtpVerifyRequest,
): Promise<FarmerSession> {
  const r = await ctx.be.post<Raw>("/auth/otp/verify", {
    phone: toE164(b.requestId),
    code: b.code.trim(),
  });
  if (r.user?.role !== "CLIENT")
    throw new GatewayError(403, {
      code: "PERFIL_ERRADO",
      message: "Este número não é de um agricultor.",
    });
  return {
    token: r.accessToken,
    expiresAt: jwtExpiry(r.accessToken),
    farmer: toFarmer(r.user),
  };
}

/* ---------- C2 · Lavra ---------- */

export function toFarm(f: Raw): Farm {
  return {
    id: f.id,
    lat: num(f.lat) ?? 0,
    lon: num(f.lon) ?? 0,
    areaHa: num(f.declaredAreaHa) ?? 0,
    outline: toOutline(f.outline),
    crop: String(f.declaredCrop ?? "").toLowerCase(),
    municipio: municipio(f.municipality),
    provincia:
      typeof f.province === "string" && f.province.trim()
        ? f.province.trim()
        : provinciaOf(municipio(f.municipality)),
    pixel: f.pixelId ?? "n/d",
    referencePoint: referencePointName(f.pixelId),
    createdAt: f.createdAt,
    ...(f.kycStatus === "VERIFICADA" || f.kycStatus === "EM_ANALISE" || f.kycStatus === "RECUSADA"
      ? { kycStatus: f.kycStatus, kycReason: typeof f.kycReason === "string" ? f.kycReason : undefined }
      : {}),
  };
}

/** Contorno da lavra vindo do backend (`Farm.outline`, JSON): só pontos válidos; menos de 3 → sem contorno. */
function toOutline(v: unknown): Farm["outline"] {
  if (!Array.isArray(v)) return undefined;
  const pts = v
    .map((p) => ({ lat: num((p as Raw)?.lat), lon: num((p as Raw)?.lon) }))
    .filter(
      (p): p is { lat: number; lon: number } => p.lat != null && p.lon != null,
    );
  return pts.length >= 3 ? pts : undefined;
}

export const regions = () => COVERAGE_REGIONS;

export async function farms(ctx: Ctx): Promise<Farm[]> {
  return (await ctx.be.get<Raw[]>("/farms", ctx.token)).map(toFarm);
}

export async function createFarm(ctx: Ctx, b: FarmInput): Promise<Farm> {
  const region = regionAt(b.lat, b.lon);
  if (region?.status === "EM_BREVE") {
    throw new GatewayError(422, {
      code: "EM_BREVE",
      message: `${SOON_TEXT}. Avisamos quando abrir.`,
      rule: "RN-02",
    });
  }
  if (!region)
    throw new GatewayError(422, {
      code: "FORA_DA_REGIAO",
      message: `Esta lavra fica fora da região coberta (${COVERAGE_TEXT}).`,
      rule: "RN-02",
    });
  // A cultura tem de ter seguro publicado na província (RN-03). Sem escolha válida, a primeira da lista.
  const options = await crops(ctx, region.provincia);
  const chosen =
    options.find((o) => norm(o.crop) === norm(b.crop ?? "")) ?? options[0];
  if (!chosen)
    throw new GatewayError(422, {
      code: "SEM_PRODUTO",
      message: "Ainda não há um seguro publicado para a sua zona.",
      rule: "RN-03",
    });
  const count = (await ctx.be.get<Raw[]>("/farms", ctx.token)).length;
  const f = await ctx.be.post<Raw>(
    "/farms",
    {
      name: `Lavra ${count + 1}`,
      province: region.provincia,
      municipality: region.municipio,
      lat: b.lat,
      lon: b.lon,
      declaredAreaHa: b.areaHa,
      declaredCrop: chosen.crop,
      ...(b.outline && b.outline.length >= 3 ? { outline: b.outline } : {}),
      // Decisão 202: propriedade da terra (KYC simulado); a API valida e bloqueia a terra de outra pessoa.
      ...(b.ownership ? { ownership: ownershipBody(b.ownership) } : {}),
    },
    ctx.token,
  );
  return toFarm(f);
}

/* ---------- C3 · Produto e simulação ---------- */

function capitalOptions(cfg: ParsedConfig): number[] {
  const { capitalMin: a, capitalMax: b } = cfg;
  if (!a || !b || a >= b) return [b || a].filter(Boolean);
  const mid = Math.round((a + b) / 2 / 5000) * 5000;
  return [...new Set([a, mid, b])].filter((v) => v >= a && v <= b);
}

const norm = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

/** Versão em vigor de um produto do catálogo público. */
const latestVersion = (c: Raw): Raw | undefined =>
  ((c.versions as Raw[]) ?? []).find((x) => x.id === c.latestVersionId) ??
  (c.versions as Raw[])?.[0];

/** «Seguro de Seca — Feijão 1.ª época (Cuanza Sul)» → «Seguro de Seca · Feijão 1.ª época» (sem travessões, D-030). */
export const productTitle = (name: unknown) =>
  String(name ?? "")
    .replace(/\s*\([^)]*\)\s*$/, "")
    .replace(/\s+[—–-]\s+/g, " · ")
    .trim();

/**
 * C2 · Culturas com seguro publicado (RN-03), por província. Só as províncias da cobertura activa: um produto de
 * uma zona fora do mapa (ex.: o antigo excesso de chuva da Huíla) não aparece ao agricultor.
 */
export async function crops(
  ctx: Ctx,
  provincia?: string | null,
): Promise<CropOption[]> {
  const provinces = [
    ...new Set(
      COVERAGE_REGIONS.filter((r) => r.status === "ACTIVA").map(
        (r) => r.provincia,
      ),
    ),
  ].filter((p) => !provincia || norm(p) === norm(provincia));
  const out = new Map<string, CropOption>();
  for (const c of await ctx.catalog()) {
    if (c.active === false) continue;
    const v = latestVersion(c);
    const cfg = parseConfig(v?.configJson);
    const region = norm(String(cfg.inamet?.regionName ?? ""));
    const prov = provinces.find((p) => region.includes(norm(p)));
    const crop = String(cfg.inamet?.crop ?? "").trim();
    if (!prov || !crop) continue;
    const key = `${norm(prov)}|${norm(crop)}`;
    const entry = out.get(key) ?? {
      crop: crop.toLowerCase(),
      label: crop,
      provincia: prov,
      products: [],
    };
    entry.products.push({
      id: c.id,
      name: productTitle(c.name),
      windowLabel: cfg.windowLabel,
    });
    out.set(key, entry);
  }
  return [...out.values()];
}

export async function activeProduct(
  ctx: Ctx,
  farmId?: string | null,
  productId?: string | null,
): Promise<ActiveProduct> {
  // Com sessão: os produtos activos para o agricultor (para a lavra, se vier; RN-02). Sem sessão: o catálogo público.
  const q = farmId ? `?farm_id=${encodeURIComponent(farmId)}` : "";
  const list: Raw[] = ctx.token
    ? await ctx.be.get<Raw[]>(`/products/active${q}`, ctx.token)
    : (await ctx.catalog()).map((c) => {
        const v = latestVersion(c) ?? {};
        return {
          productId: c.id,
          name: c.name,
          isPilot: c.isPilot,
          version: v.version,
          configJson: v.configJson,
        };
      });
  const p =
    (productId ? list.find((x) => x.productId === productId) : undefined) ??
    (farmId ? list[0] : undefined) ??
    list.find((x) => x.isPilot) ??
    list[0];
  if (!p)
    throw new GatewayError(404, {
      code: "SEM_PRODUTO",
      message: "Ainda não há um seguro publicado para a sua zona.",
    });
  const cfg = parseConfig(p.configJson);
  const dates = campaignDates(new Date(), cfg);
  // Mais de um produto para a mesma lavra (ex.: feijão de 1.ª e de 2.ª época): o agricultor escolhe a época.
  const alternatives =
    farmId && list.length > 1
      ? list.map((x) => ({
          id: x.productId as string,
          name: productTitle(x.name),
          windowLabel: parseConfig(x.configJson).windowLabel,
          sellable: x.sellable !== false,
          subscriptionOpen: x.subscription ? x.subscription.open !== false : undefined,
        }))
      : undefined;
  return {
    id: p.productId,
    version: versionLabel(p.version),
    name: productTitle(p.name) || undefined,
    windowLabel: cfg.windowLabel || undefined,
    pctTiers: cfg.pctTiers,
    alternatives,
    // Decisão 198: sem o campo (catálogo público ou API antiga), assume-se que se vende e a cotação decide.
    sellable: p.sellable !== false,
    notSellableReason: typeof p.notSellableReason === "string" ? p.notSellableReason : null,
    subscription: toSubscription(p.subscription),
    crop: String(cfg.inamet?.crop ?? ""),
    direction: cfg.direction,
    capitalOptions: capitalOptions(cfg),
    triggerMm: cfg.triggerMm,
    exitMm: cfg.exitMm,
    curve: cfg.curve,
    curveSteps: cfg.curveSteps,
    // A taxa final sai de cada simulação (POST /quotes).
    ratePct: null,
    subsidyPct: cfg.subsidyPct,
    ...dates,
    primarySource: sourceName(DECISION_SOURCE),
    confirmationSource: sourceName(CONFIRMATION_SOURCE),
    history: { paidYears: 0, totalYears: 0, seasons: [] },
    demo: false,
  };
}

/**
 * Tabela «se chover → recebe». Dois formatos de `severityTable`:
 * - degraus do Anexo A.5 (o primeiro degrau já paga, no próprio T): «menos de 552,8 mm → 25 000 Kz». Os limites são
 *   estritos, como no motor do backend: chover exactamente o limite ainda não paga.
 * - pontos da curva (o primeiro degrau a seguir a T): «310 mm ou mais», «250 mm», «185 mm ou menos».
 */
export function payoutTable(
  q: Raw,
  T: number,
  E: number,
  tiers?: ActiveProduct["pctTiers"],
  normalMm?: number,
): PayoutRow[] {
  const rows = ((q.severityTable as Raw[]) ?? []).map((r) => ({
    rainMm: mm1(r.rainfallMm),
    payout: kz(r.indemnityKz ?? r.payoutKz),
    severity: r.severity as SeverityLevel,
  }));
  const dry = E < T;
  const stairs =
    rows.length > 0 &&
    rows.some((r) => Math.abs(r.rainMm - T) < 0.1 && r.payout > 0);
  if (stairs) {
    const sorted = [...rows].sort((a, b) =>
      dry ? b.rainMm - a.rainMm : a.rainMm - b.rainMm,
    );
    const pctOf = (mm: number, i: number) =>
      tiers?.[i]?.limitPct ??
      (normalMm ? Math.round((mm / normalMm) * 1000) / 10 : undefined);
    return [
      {
        rainMm: T,
        label: `${mmText(T)} mm ou ${dry ? "mais" : "menos"}`,
        payout: 0,
        severity: "SEM_EVENTO",
        pctOfNormal: pctOf(T, 0),
      },
      ...sorted.map((r, i) => ({
        ...r,
        label: `${dry ? "menos de" : "mais de"} ${mmText(r.rainMm)} mm`,
        pctOfNormal: pctOf(r.rainMm, i),
      })),
    ];
  }
  const label = (mm: number, edge: "T" | "E" | null) =>
    edge === "T"
      ? `${mm} mm ou ${dry ? "mais" : "menos"}`
      : edge === "E"
        ? `${mm} mm ou ${dry ? "menos" : "mais"}`
        : `${mm} mm`;
  return [
    { rainMm: T, label: label(T, "T"), payout: 0, severity: "SEM_EVENTO" },
    ...rows.map((r) => ({
      ...r,
      label: label(r.rainMm, r.rainMm === E ? "E" : null),
    })),
  ];
}

/** 552.8 → "552,8"; 310 → "310" (só para as frases da tabela; os números dos ecrãs usam o formatador). */
const mmText = (mm: number) =>
  Number.isInteger(mm) ? String(mm) : mm.toFixed(1).replace(".", ",");

/** `premiumBreakdown` do backend (Anexo A.3) → decomposição do prémio do front. */
export function toBreakdown(
  b: Raw | null | undefined,
): PremiumBreakdown | undefined {
  if (!b || typeof b !== "object" || b.totalPremiumKz === undefined)
    return undefined;
  return {
    model: String(b.pricingModel ?? ""),
    paramsVersion:
      typeof b.pricingParamsVersion === "string"
        ? b.pricingParamsVersion
        : undefined,
    expectedLossPct: num(b.expectedLossPct) ?? 0,
    sigmaPct: num(b.sigmaPct) ?? undefined,
    lambda: num(b.lambda) ?? undefined,
    pure: kz(b.purePremiumKz),
    risk: num(b.riskPremiumKz) === null ? undefined : kz(b.riskPremiumKz),
    commercial:
      num(b.commercialPremiumKz) === null
        ? undefined
        : kz(b.commercialPremiumKz),
    taxes: num(b.taxesKz) === null ? undefined : kz(b.taxesKz),
    total: kz(b.totalPremiumKz),
    commercialRatePct: num(b.commercialRatePct) ?? 0,
    maxCommercialRatePct: num(b.maxCommercialRatePct) ?? undefined,
    expensesPct: num(b.expensesPct) ?? undefined,
    seriesYears: num(b.seriesYears) ?? undefined,
    seriesFilledBySatellite:
      typeof b.seriesFilledBySatellite === "boolean"
        ? b.seriesFilledBySatellite
        : undefined,
    sellable: typeof b.sellable === "boolean" ? b.sellable : undefined,
    minPremiumApplied: b.minPremiumApplied === true,
  };
}

/** Normal da janela principal (mm), da decomposição do prémio (`normalsByWindowId`). */
function normalOf(b: Raw | null | undefined): number | undefined {
  const n =
    b && typeof b.normalsByWindowId === "object"
      ? Object.values(b.normalsByWindowId as Raw)[0]
      : undefined;
  return num(n) ?? undefined;
}

/* ---------- RN-89 · Duas camadas ---------- */

const optNum = (v: unknown) => num(v) ?? undefined;
const optKz = (v: unknown) => (num(v) === null ? undefined : kz(v));
const SEVERITIES = new Set([
  "SEM_EVENTO",
  "LEVE",
  "MODERADA",
  "SEVERA",
  "MAXIMA",
]);

/**
 * `{ summary, calculation }` do backend (quote, apólice ou sinistro) → `PlainExplanation`.
 * Sem `summary` devolve `undefined`: o ecrã mantém os textos por direcção.
 */
export function toExplanation(
  raw: Raw | null | undefined,
): PlainExplanation | undefined {
  if (!raw || typeof raw.summary !== "string" || !raw.summary.trim())
    return undefined;
  const c: Raw = raw.calculation ?? {};
  const sev =
    typeof c.severityLabel === "string"
      ? c.severityLabel.toUpperCase()
      : undefined;
  return {
    summary: raw.summary,
    calculation: {
      mode: String(c.mode ?? "FINAL_SETTLEMENT"),
      formula: typeof c.formula === "string" ? c.formula : undefined,
      rules: Array.isArray(c.rules)
        ? c.rules
            .map(String)
            .filter((r: string): r is `RN-${string}` => r.startsWith("RN-"))
        : [],
      observedMm: optNum(c.observedMm),
      accumulatedMm: optNum(c.accumulatedMm),
      p95RemainingMm: optNum(c.p95RemainingMm),
      maxPossibleMm: optNum(c.maxPossibleMm),
      triggerMm: optNum(c.triggerMm),
      exitMm: optNum(c.exitMm),
      excessTriggerMm: optNum(c.excessTriggerMm),
      excessExitMm: optNum(c.excessExitMm),
      capital: optKz(c.capitalKz),
      payoutPct: optNum(c.payoutPct),
      indemnity: optKz(c.indemnityKz),
      alreadyPaid: optKz(c.alreadyPaidKz),
      netPayable: optKz(c.netPayableKz),
      severity:
        sev && SEVERITIES.has(sev)
          ? (sev as PlainExplanation["calculation"]["severity"])
          : undefined,
      source: c.sourceCode ? sourceName(c.sourceCode) : undefined,
      datasetHash:
        typeof c.datasetHash === "string" ? c.datasetHash : undefined,
    },
  };
}

/** C5 · explicação da apólice (a da simulação que lhe deu origem). */
export async function policyExplanation(
  ctx: Ctx,
  id: string,
): Promise<PlainExplanation | null> {
  const uuid = await policyUuid(ctx, id);
  return (
    toExplanation(
      await ctx.be.get<Raw>(`/policies/${uuid}/explanation`, ctx.token),
    ) ?? null
  );
}

export function toQuote(
  ctx: Ctx,
  q: Raw,
  version?: number,
  cfg?: ParsedConfig,
): Quote {
  const T = mm1(q.triggerT);
  const E = mm1(q.exitE);
  const b = (q.premiumBreakdown ?? q.pricingBreakdownJson) as Raw | undefined;
  const normalMm = normalOf(b);
  return {
    id: q.id,
    farmId: q.farmId,
    productVersion: version ? versionLabel(version) : "v1",
    capital: kz(q.capitalKz),
    premium: {
      total: kz(q.totalPremiumKz),
      farmer: kz(q.farmerShareKz),
      sponsor: kz(q.sponsorShareKz),
      sponsorName: "Patrocinador",
    },
    triggerMm: T,
    exitMm: E,
    table: payoutTable(q, T, E, cfg?.pctTiers, normalMm),
    history: {
      paidYears: num(q.historicalTriggerCount) ?? 0,
      totalYears: num(q.historicalTotalYears) ?? 0,
      seasons: [],
    },
    validUntil: q.expiresAt,
    createdAt: q.createdAt,
    explanation: toExplanation(q.explanation ?? q.explanationJson ?? q),
    normalMm,
    referencePoint:
      typeof b?.referenceStation === "string" ? b.referenceStation : undefined,
    breakdown: toBreakdown(b),
  };
}

/** Decisão 200 (RN-04): o período de adesão como a API o devolve; sem ele (API antiga), undefined. */
export function toSubscription(s: Raw | undefined): SubscriptionStatus | undefined {
  if (!s || typeof s !== "object" || typeof s.open !== "boolean") return undefined;
  return {
    open: s.open,
    opensAt: String(s.opensAt ?? ""),
    closesAt: String(s.closesAt ?? ""),
    message: String(s.message ?? ""),
  };
}

export async function createQuote(ctx: Ctx, b: QuoteRequest): Promise<Quote> {
  const body: Raw = { farmId: b.farmId, capitalKz: b.capital };
  if (b.productId) body.productId = b.productId;
  const q = await ctx.be.post<Raw>("/quotes", body, ctx.token);
  const v = await versionConfig(ctx, q.productVersionId);
  return { ...toQuote(ctx, q, v?.version.version, v?.cfg), subscription: toSubscription(q.subscription) };
}

export async function quote(ctx: Ctx, id: string): Promise<Quote> {
  const q = await ctx.be.get<Raw>(
    `/quotes/${encodeURIComponent(id)}`,
    ctx.token,
  );
  const v = await versionConfig(ctx, q.productVersionId);
  return toQuote(ctx, q, v?.version.version, v?.cfg);
}

/* ---------- C4 · Condições, aceitação e pagamento ---------- */

export async function terms(ctx: Ctx): Promise<Terms> {
  const t = await ctx.be.get<Raw>("/terms/current");
  // O texto das condições vem inteiro do backend; parte-se por frases para ler melhor no telemóvel.
  // Sem lookbehind (o Hermes da app pode não o suportar): marca o fim de cada frase e parte aí.
  const parts = String(t.termsText ?? "")
    .replace(/\.\s+(?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ])/g, ".\u0000")
    .split("\u0000")
    .map((s) => s.trim())
    .filter(Boolean);
  const [title, ...body] = parts;
  return {
    version: t.version ?? versionLabel(t.versionNumber),
    sections: [
      {
        id: "condicoes",
        title: title ?? "Condições gerais",
        body: body.join(" ") || title || "",
      },
    ],
  };
}

async function policyContext(ctx: Ctx) {
  const farmsById = new Map<string, Raw>();
  for (const f of await ctx.be.get<Raw[]>("/farms", ctx.token))
    farmsById.set(f.id, f);
  return farmsById;
}

function timeline(
  p: Raw,
  windowEnd: string,
  windowStart: string,
  claims: Raw[],
): ClientPolicy["timeline"] {
  const active = p.status !== "PENDENTE_PAGAMENTO" && p.status !== "CANCELADA";
  const final = claims.find((c) => c.settlementPhase === "FINAL_SETTLEMENT");
  const closed = p.status === "ENCERRADA" || Boolean(final);
  const now = Date.now();
  const inWindow =
    now >= Date.parse(windowStart) && now <= Date.parse(windowEnd);
  const afterWindow = closed || now > Date.parse(windowEnd);
  const paid =
    final?.paymentOrder?.status === "CONFIRMADO" ||
    (final && !kz(final.netPayableKz));
  return [
    active
      ? {
          step: "APOLICE",
          state: "FEITO",
          at: p.issuedAt ?? undefined,
          label: "Apólice emitida",
        }
      : { step: "APOLICE", state: "ACTUAL", label: "Falta pagar o prémio" },
    {
      step: "MONITORIZACAO",
      state: !active
        ? "POR_FAZER"
        : afterWindow
          ? "FEITO"
          : inWindow
            ? "ACTUAL"
            : "POR_FAZER",
      at: windowEnd,
      label: "Época a decorrer",
    },
    {
      step: "AVALIACAO",
      state: !active
        ? "POR_FAZER"
        : final
          ? "FEITO"
          : afterWindow
            ? "ACTUAL"
            : "POR_FAZER",
      at: final?.evaluatedAt,
      label: "Resultado",
    },
    {
      step: "PAGAMENTO",
      state: !final ? "POR_FAZER" : paid ? "FEITO" : "ACTUAL",
      at: final?.paymentOrder?.updatedAt,
      label: "Pagamento, se houver",
    },
  ];
}

export async function toClientPolicy(
  ctx: Ctx,
  p: Raw,
  farmsById: Map<string, Raw>,
  claims: Raw[] = [],
): Promise<ClientPolicy> {
  const v = await versionConfig(ctx, p.productVersionId);
  const cfg = v?.cfg ?? parseConfig(null);
  const dates = seasonDates(p.season, cfg.windowStart, cfg.windowEnd);
  const farm = farmsById.get(p.farmId) ?? { ...p.farm, id: p.farmId };
  // Anexo A.5: os limites em mm são os da estação da lavra, congelados na apólice. Vêm do índice e da simulação.
  let triggerMm = cfg.triggerMm;
  let exitMm = cfg.exitMm;
  let normalMm: number | undefined;
  if (cfg.pctTiers) {
    const [ix, q] = await Promise.all([
      ctx.be.get<Raw>(`/policies/${p.id}/index`, ctx.token).catch(() => null),
      p.quoteId
        ? ctx.be.get<Raw>(`/quotes/${p.quoteId}`, ctx.token).catch(() => null)
        : Promise.resolve(null),
    ]);
    triggerMm = mm1(ix?.triggerT ?? q?.triggerT);
    exitMm = mm1(ix?.exitE ?? q?.exitE);
    normalMm = normalOf(
      (q?.premiumBreakdown ?? q?.pricingBreakdownJson) as Raw | undefined,
    );
  }
  return {
    id: ctx.ids.label(p.id, p.policyNumber),
    status: p.status,
    productVersion: versionLabel(v?.version.version ?? p.product?.version ?? 1),
    crop: cfg.inamet?.crop ?? toFarm(farm).crop,
    direction: cfg.direction,
    capital: kz(p.capitalKz),
    premium: {
      total: kz(p.farmerShareKz) + kz(p.sponsorShareKz),
      farmer: kz(p.farmerShareKz),
      farmerPaid: p.status !== "PENDENTE_PAGAMENTO",
      sponsor: kz(p.sponsorShareKz),
      sponsorPaid: p.sponsorReceivableStatus === "RECEBIDO",
    },
    farm: toFarm(farm),
    ...dates,
    triggerMm,
    exitMm,
    pctTiers: cfg.pctTiers,
    normalMm,
    curve: cfg.curve,
    curveSteps: cfg.pctTiers ? cfg.pctTiers.length : cfg.curveSteps,
    issuanceRef:
      typeof p.externalIssuanceRef === "string"
        ? p.externalIssuanceRef
        : undefined,
    primarySource: sourceName(DECISION_SOURCE),
    confirmationSource: sourceName(CONFIRMATION_SOURCE),
    issuedAt: p.issuedAt ?? null,
    acceptance: p.acceptedAt
      ? { at: p.acceptedAt, termsVersion: p.acceptedTermsVersion }
      : null,
    timeline: timeline(p, dates.windowEnd, dates.windowStart, claims),
  };
}

/** Id do front (número da apólice) → UUID do backend; recarrega a lista se ainda não for conhecido. */
export async function policyUuid(ctx: Ctx, id: string): Promise<string> {
  const known = ctx.ids.uuid(id);
  if (known) return known;
  for (const p of await ctx.be.get<Raw[]>("/policies", ctx.token))
    ctx.ids.label(p.id, p.policyNumber);
  const again = ctx.ids.uuid(id);
  if (!again)
    throw new GatewayError(404, {
      code: "APOLICE_NAO_ENCONTRADA",
      message: "Não encontrámos esta apólice.",
    });
  return again;
}

/** C5 e G4 · PDF oficial: o backend gera-o (`GET /policies/{uuid}/pdf`, cliente e gestor). */
export async function policyPdfLink(
  ctx: Ctx,
  id: string,
): Promise<OfficialPdfLink> {
  const uuid = await policyUuid(ctx, id);
  return {
    url: ctx.be.url(`/policies/${encodeURIComponent(uuid)}/pdf`),
    filename: `${id}.pdf`,
  };
}

export async function acceptQuote(
  ctx: Ctx,
  quoteId: string,
  b: AcceptQuoteRequest,
): Promise<ClientPolicy> {
  const p = await ctx.be.post<Raw>(
    `/quotes/${encodeURIComponent(quoteId)}/accept`,
    { acceptedTermsVersion: b.termsVersion, acceptBasisRisk: b.basisRiskAccepted === true },
    ctx.token,
  );
  return policy(ctx, p.id);
}

export async function payPremium(
  ctx: Ctx,
  id: string,
  b: PremiumPaymentRequest,
): Promise<PremiumPayment> {
  const uuid = await policyUuid(ctx, id);
  const p = await ctx.be.post<Raw>(
    `/policies/${uuid}/premium-payment`,
    { channel: b.method ?? "UNITEL_MONEY" },
    ctx.token,
  );
  const ok = p.status === "ACTIVA";
  return {
    policyId: ctx.ids.label(p.id, p.policyNumber),
    status: ok ? "CONFIRMADO" : "PENDENTE",
    amount: kz(p.farmerShareKz),
    reference: p.externalIssuanceRef ?? null,
  };
}

/* ---------- C5 · Apólices ---------- */

export async function policies(ctx: Ctx): Promise<ClientPolicy[]> {
  const [list, farmsById] = await Promise.all([
    ctx.be.get<Raw[]>("/policies", ctx.token),
    policyContext(ctx),
  ]);
  const withClaims = await Promise.all(
    list.map(async (p) => {
      const claims =
        p.status === "ACTIVA" || p.status === "ENCERRADA"
          ? await ctx.be
              .get<Raw[]>(`/policies/${p.id}/claims`, ctx.token)
              .catch(() => [])
          : [];
      return toClientPolicy(ctx, p, farmsById, claims);
    }),
  );
  // Mais recente primeiro.
  return withClaims.reverse();
}

export async function policy(ctx: Ctx, id: string): Promise<ClientPolicy> {
  const uuid = await policyUuid(ctx, id);
  const [p, farmsById, claims] = await Promise.all([
    ctx.be.get<Raw>(`/policies/${uuid}`, ctx.token),
    policyContext(ctx),
    ctx.be.get<Raw[]>(`/policies/${uuid}/claims`, ctx.token).catch(() => []),
  ]);
  return toClientPolicy(ctx, p, farmsById, claims);
}

/* ---------- C6 · Chuva ---------- */

const MONTHS = [
  "Jan",
  "Fev",
  "Mar",
  "Abr",
  "Mai",
  "Jun",
  "Jul",
  "Ago",
  "Set",
  "Out",
  "Nov",
  "Dez",
];

export async function rainIndex(ctx: Ctx, id: string): Promise<RainIndex> {
  const uuid = await policyUuid(ctx, id);
  const [ix, claims] = await Promise.all([
    ctx.be.get<Raw>(`/policies/${uuid}/index`, ctx.token),
    ctx.be
      .get<Raw[]>(`/policies/${uuid}/claims`, ctx.token)
      .catch(() => [] as Raw[]),
  ]);
  const readings = ((ix.readings as Raw[]) ?? [])
    .slice()
    .sort((a, b) => num(a.dekadIndex)! - num(b.dekadIndex)!);
  let prevAcc = 0;
  let prevNorm = 0;
  const dekads: RainDekad[] = readings.map((r) => {
    const end = new Date(r.asOfDate);
    const day = end.getUTCDate();
    const part = day <= 10 ? 1 : day <= 20 ? 2 : 3;
    const start = new Date(
      Date.UTC(
        end.getUTCFullYear(),
        end.getUTCMonth(),
        part === 1 ? 1 : part === 2 ? 11 : 21,
      ),
    );
    const acc = mm1(r.accumulatedMm);
    const norm = mm1(r.normalToDateMm);
    const d: RainDekad = {
      start: start.toISOString(),
      label: `${part}.ª ${MONTHS[end.getUTCMonth()]}`,
      rainMm: Math.max(0, Math.round((acc - prevAcc) * 10) / 10),
      normalMm: Math.max(0, Math.round((norm - prevNorm) * 10) / 10),
    };
    prevAcc = acc;
    prevNorm = norm;
    return d;
  });
  const final = claims.some((c) => c.settlementPhase === "FINAL_SETTLEMENT");
  const review = claims.find((c) => c.status === "EM_ANALISE");
  return {
    policyId: ctx.ids.label(uuid, ix.policyNumber),
    accumulatedMm: mm1(ix.accumulatedMm),
    normalToDateMm: mm1(ix.normalToDateMm),
    triggerMm: mm1(ix.triggerT),
    exitMm: mm1(ix.exitE),
    dekads,
    source: sourceName(ix.sourceCode),
    confirmationSource: sourceName(CONFIRMATION_SOURCE),
    updatedAt: ix.lastUpdatedAt ?? new Date().toISOString(),
    phase: final ? "AVALIADA" : readings.length ? "DURANTE" : "ANTES_DA_EPOCA",
    pendingConfirmation: review
      ? {
          reason: "CONFLITO_FONTES",
          answerBy: new Date(
            Date.parse(review.evaluatedAt ?? review.createdAt) + 10 * DAY,
          ).toISOString(),
        }
      : null,
    simulated: ix.campaignMode === "REPLAY",
  };
}

/* ---------- C7 · Sinistros e avisos ---------- */

/** Estado do sinistro do backend → estado mostrado ao cliente. */
export function claimStatus(c: Raw): ClaimStatus {
  if (c.status === "EM_ANALISE") return "EM_ANALISE";
  if (c.status === "REJEITADO") return "SEM_PAGAMENTO";
  if (!kz(c.indemnityKz) && !kz(c.netPayableKz)) return "SEM_PAGAMENTO";
  return "APROVADO";
}

export async function policyClaims(
  ctx: Ctx,
  id: string,
): Promise<ClientClaim[]> {
  const uuid = await policyUuid(ctx, id);
  const list = await ctx.be.get<Raw[]>(`/policies/${uuid}/claims`, ctx.token);
  return list.map((c) => ({
    id: ctx.ids.label(c.id, null, "SN-"),
    policyId: ctx.ids.label(uuid),
    phase: c.settlementPhase === "ADVANCE" ? "ADVANCE" : "FINAL_SETTLEMENT",
    alreadyPaidAdvance: kz(c.alreadyPaidAdvanceKz) || undefined,
    status: claimStatus(c),
    rainMm: num(c.decisionRainfallMm),
    amount:
      c.netPayableKz === null || c.netPayableKz === undefined
        ? null
        : kz(c.netPayableKz),
    rule: c.ruleCode ?? "RN-50",
    payment: c.paymentOrder
      ? {
          id: ctx.ids.label(c.paymentOrder.id, null, "PG-"),
          status: c.paymentOrder.status,
          reference: c.paymentOrder.referenceCode ?? null,
          at: c.paymentOrder.updatedAt ?? null,
        }
      : null,
    explanation: toExplanation(c.explanationJson ?? c.explanation ?? c),
    receipt: c.receiptJson ?? undefined,
  }));
}

/** RN-96 · verificador público: o recibo segue tal como está (o backend refaz o hash e a conta). */
export async function verifyReceipt(
  ctx: Ctx,
  receipt: Raw,
): Promise<ReceiptCheck> {
  const r = await ctx.be.post<Raw>("/public/verify-receipt", receipt);
  return {
    hashValid: r.hashValid === true,
    mathValid: r.mathValid === true,
    recomputedIndemnityKz: kz(r.recomputedIndemnityKz),
    discrepancyKz: kz(r.discrepancyKz),
  };
}

const NOTICE: Record<string, { kind: NotificationKind; title: string }> = {
  POLICY_ISSUED: { kind: "APOLICE_EMITIDA", title: "Apólice emitida" },
  USSD_ENROLLMENT_REQUEST: {
    kind: "APOLICE_EMITIDA",
    title: "Pedido de adesão",
  },
  PAYOUT_CONFIRMED: { kind: "PAGAMENTO", title: "Pagamento enviado" },
  PAYMENT_RETRY_EXHAUSTED: {
    kind: "PAGAMENTO",
    title: "Pagamento por confirmar",
  },
  SEASON_COMPLETED_NO_PAYOUT: {
    kind: "RESULTADO",
    title: "Resultado da época",
  },
  COMPLAINT_OPENED: { kind: "RECLAMACAO", title: "Reclamação recebida" },
  COMPLAINT_RESOLVED: { kind: "RECLAMACAO", title: "Reclamação respondida" },
};

export async function notifications(ctx: Ctx): Promise<ClientNotification[]> {
  const [list, pols] = await Promise.all([
    ctx.be.get<Raw[]>("/notifications", ctx.token),
    ctx.be.get<Raw[]>("/policies", ctx.token).catch(() => []),
  ]);
  for (const p of pols) ctx.ids.label(p.id, p.policyNumber);
  return list
    .filter((n) => NOTICE[n.messageType])
    .map((n) => ({
      id: n.id,
      kind: NOTICE[n.messageType].kind,
      title: NOTICE[n.messageType].title,
      text: n.summaryText,
      at: n.createdAt,
      read: Boolean(n.readAt) || ctx.readNotices.has(n.id),
      policyId: n.policyId ? ctx.ids.label(n.policyId) : undefined,
    }))
    .sort((a, b) => b.at.localeCompare(a.at));
}

/**
 * Marca avisos como lidos (decisão 138). O backend guarda o estado (`readAt`), por isso iPhone, iPad e web
 * vêem o mesmo. A cópia local continua: sem rede, o aviso fica lido neste aparelho e o ponto não volta.
 */
export async function markRead(
  ctx: Ctx,
  ids?: string[],
): Promise<{ updated: number; unread: number }> {
  const all = await notifications(ctx);
  const target = ids ?? all.filter((n) => !n.read).map((n) => n.id);
  let updated = 0;
  for (const id of target) {
    if (!ctx.readNotices.has(id)) {
      ctx.readNotices.add(id);
      updated++;
    }
  }
  if (updated) ctx.saveRead?.();
  if (target.length > 0) {
    try {
      const r = await ctx.be.post<{ updated: number; unread: number }>(
        "/notifications/read",
        { ids: target },
        ctx.token,
      );
      return { updated: Math.max(updated, r.updated), unread: r.unread };
    } catch {
      /* sem rede ou backend antigo: fica a cópia local */
    }
  }
  return {
    updated,
    unread: all.filter((n) => !n.read && !ctx.readNotices.has(n.id)).length,
  };
}

/* ---------- C8 · Reclamação ---------- */

const REASONS: Record<string, string> = {
  PERDI_COLHEITA: "Perdi a colheita",
  RECEBI_MENOS: "Recebi menos do que esperava",
  OUTRO: "Outro motivo",
};

export async function complaint(
  ctx: Ctx,
  b: ComplaintRequest,
): Promise<Complaint> {
  const uuid = await policyUuid(ctx, b.policyId);
  const description = b.reason
    ? `${REASONS[b.reason] ?? b.reason}. ${b.text}`
    : b.text;
  const c = await ctx.be.post<Raw>(
    "/complaints",
    { policyId: uuid, description },
    ctx.token,
  );
  return {
    id: ctx.ids.label(c.id, null, "RC-"),
    policyId: ctx.ids.label(uuid),
    status:
      c.status === "ABERTA" || c.status === "AGUARDANDO_DADOS"
        ? "EM_ANALISE"
        : "RESPONDIDA",
    createdAt: c.createdAt,
    answerBy: new Date(Date.parse(c.createdAt) + 10 * DAY).toISOString(),
  };
}

/* ---------- Perfil e novidades (decisão 138) ---------- */

/** Corrigir o nome (PATCH /me). */
export async function updateProfile(ctx: Ctx, b: UpdateProfileRequest) {
  return toFarmer(
    await ctx.be.patch<Raw>("/me", { name: b.name.trim() }, ctx.token),
  );
}

export function toAnnouncement(a: Raw): Announcement {
  const key = (ANNOUNCEMENT_IMAGE_KEYS as readonly string[]).includes(
    a.imageKey,
  )
    ? (a.imageKey as AnnouncementImageKey)
    : null;
  return {
    id: a.id,
    title: a.title,
    body: a.body,
    tag: a.tag || "Novidade",
    imageKey: key,
    link:
      a.linkUrl && a.linkLabel ? { label: a.linkLabel, url: a.linkUrl } : null,
  };
}

/** Novidades activas (público). Sem rota no backend, a lista fica vazia e o Início mostra só as dicas. */
export async function announcements(ctx: Ctx): Promise<Announcement[]> {
  try {
    return (await ctx.be.get<Raw[]>("/announcements", ctx.token)).map(
      toAnnouncement,
    );
  } catch {
    return [];
  }
}

/* ---------- USSD e SMS ---------- */

export async function ussd(ctx: Ctx, b: UssdRequest): Promise<string> {
  const body = { ...b, phoneNumber: toE164(b.phoneNumber) };
  if (!ctx.ussd) return ctx.be.postText("/ussd", body);
  // Contrato do gateway: `text` com o histórico todo separado por «*», resposta em texto com CON ou END.
  let res: Response;
  try {
    res = await ctx.ussd.fetch(`${ctx.ussd.url.replace(/\/$/, "")}/ussd`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "text/plain" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new GatewayError(503, {
      code: "USSD_INDISPONIVEL",
      message: "O serviço *123# não respondeu. Tente de novo.",
    });
  }
  const raw = (await res.text()).trim();
  if (!res.ok || !/^(CON|END) /.test(raw)) {
    throw new GatewayError(502, {
      code: "USSD_RESPOSTA_INVALIDA",
      message: "O serviço *123# deu uma resposta inesperada. Tente de novo.",
    });
  }
  return raw;
}

/**
 * Caixa de SMS simulada de um telefone (o OTP só chega por aqui na demonstração). Usa a rota de
 * demonstração do backend quando existir; sem ela, devolve vazio.
 */
export async function smsInbox(ctx: Ctx, phone: string): Promise<SmsMessage[]> {
  try {
    const list = await ctx.be.get<Raw[]>(
      `/demo/sms-inbox?phone=${encodeURIComponent(toE164(phone))}`,
    );
    return list.map((m) => ({
      id: m.id,
      to: toLocal(m.phoneNumber),
      text: m.summaryText,
      at: m.createdAt,
      simulated: true as const,
    }));
  } catch {
    return [];
  }
}
