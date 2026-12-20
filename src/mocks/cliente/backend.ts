/**
 * Backend fictício do CLIENTE (decisão 39): uma função por rota do plano (docs/arquivo/victor/plano.md),
 * cada uma devolve `{ status, body }`. Erros no formato ApiError { code, message, rule }.
 * TS puro: a web embrulha-o em MSW (src/mocks/handlers-cliente.ts) e a app Expo num transporte de mock.
 *
 * Regras aplicadas: RN-01 (registo e OTP), RN-02 (região), RN-03 (cultura), RN-04 (janela de subscrição),
 * RN-05 (duplicado), RN-06 (área), RN-07 (capital), RN-10 a RN-13 (simulação), RN-20 a RN-22 (aceitação,
 * pagamento do prémio, emissão), RN-53 (indemnização), RN-57 (Kz inteiros), RN-84 (reclamação).
 *
 * Relógios (um por conceito, decisão 89):
 * - Segurança no relógio REAL (`realNow`): OTP (expira, reenvio, bloqueio), sessão (30 min sem actividade),
 *   sessão USSD (180 s). Cálculo, comparação e `expiresAt` devolvido usam todos o relógio real.
 * - Negócio no relógio da DEMO (`clock`, 2018/19): janela de subscrição, validade da simulação (`validUntil`),
 *   aceitação, emissão, fases da época, avisos, SMS e sinistros.
 * Os clientes (web e app) nunca comparam `expiresAt` do OTP com o relógio do aparelho: a API decide (410/429).
 */
import type {
  AcceptQuoteRequest,
  ActiveProduct,
  ClientApiError,
  ClientClaim,
  ClientDemoClock,
  ClientDemoClockRequest,
  ClientNotification,
  ClientPolicy,
  Complaint,
  ComplaintRequest,
  CoverageRegion,
  Farm,
  FarmInput,
  Farmer,
  FarmerSession,
  IsoDate,
  Kz,
  NotificationsReadRequest,
  OtpRequest,
  OtpRequestResponse,
  OtpVerifyRequest,
  PayoutRow,
  SeverityLevel,
  PremiumPayment,
  PremiumPaymentRequest,
  Quote,
  QuoteRequest,
  RainIndex,
  RegisterRequest,
  SmsMessage,
  Terms,
  UssdRequest,
} from "../../types";
import { payoutKz } from "../../components/domain/payout";
import { formatKz } from "../../lib/format";
import { PRODUCT_VERSION, SEASON, SEASON_START_YEAR, claimId, paymentId, policyId } from "../constants";
import { product } from "../data";
import { MOCK_DIRECTION, createClock, mdShort, phaseFor, publishedParams, seasonDates, windowMonthsLabel } from "./clock";
import { noPay, paySide } from "../../lib/copy/direction";
import { seasonNotices, smsTexts, texts, toNotification, type DerivedNotice } from "./notices";
import { COVERAGE_REGIONS, COVERAGE_TEXT, municipioAt, pixelAt, provinciaOf } from "./regions";
import { rainIndexAt, seasonTotalMm } from "./rain";
import { arrivalOf, inboxFor, pushSms } from "./sms";
import { SEED_FARMER_ID, SEED_POLICY_ID, createState, type ClientState, type FarmerRec, type PolicyRec } from "./state";
import { runUssd } from "./ussd";
import {
  DAY_MS,
  MIN_MS,
  fail,
  isValidPhone,
  maskDocument,
  normalizePhone,
  ok,
  pad6,
  randomDigits,
  randomHex,
  type BackendResult,
} from "./util";

/* ---------- Constantes das regras ---------- */

export const OTP_LENGTH = 6;
export const OTP_TTL_MS = 5 * MIN_MS;
export const OTP_RESEND_MS = 60_000;
export const OTP_MAX_ATTEMPTS = 3;
/** Bloqueio depois de 3 códigos errados (RN-01, decisão 41). */
export const OTP_LOCK_MS = 15 * MIN_MS;
/** Sessão expira após 30 min sem actividade (como no G1). */
export const SESSION_IDLE_MS = 30 * MIN_MS;
export const QUOTE_VALID_MS = 7 * DAY_MS;
export const MIN_AREA_HA = 0.25;
/** Máximo configurado da área (RN-06, decisão 42). */
export const MAX_AREA_HA = 10;
export const MIN_COMPLAINT_CHARS = 10;
export const COMPLAINT_ANSWER_MS = 10 * DAY_MS;
/** Carteira que falha sempre o pagamento do prémio (estado de erro da demo, decisão 43). */
export const FAILING_WALLET_SUFFIX = "000";
export const SPONSOR_NAME = "Patrocinador (demonstração)";
export const TERMS_VERSION = PRODUCT_VERSION;

type Err = ClientApiError;

const Y = SEASON_START_YEAR;
const iso = (ms: number) => new Date(ms).toISOString().replace(".000Z", "Z");
/** "31/10/2018" em hora de Angola. */
const ddmmyyyy = (isoDate: IsoDate) => {
  const d = new Date(Date.parse(isoDate) + 3_600_000);
  return `${String(d.getUTCDate()).padStart(2, "0")}/${String(d.getUTCMonth() + 1).padStart(2, "0")}/${d.getUTCFullYear()}`;
};
const ddmm = (isoDate: IsoDate) => ddmmyyyy(isoDate).slice(0, 5);

const unauthorized = () => fail(401, "SESSAO_INVALIDA", "A sessão terminou. Entre de novo com o código SMS.");
const notFound = (what: string) => fail(404, "NAO_ENCONTRADO", `${what} não encontrada.`);

export interface ClientBackendOptions {
  /** Relógio real (ms). Os testes passam um relógio falso para avançar o tempo. */
  now?: () => number;
}

export function createClientBackend(opts: ClientBackendOptions = {}) {
  const realNow = opts.now ?? (() => Date.now());
  const clock = createClock(realNow);
  let s: ClientState = createState();
  seedNotices();

  /* ---------- Ajudantes ---------- */

  function seedNotices() {
    const p = s.policies.find((x) => x.id === SEED_POLICY_ID);
    const f = s.farmers.find((x) => x.farmer.id === SEED_FARMER_ID);
    // Chega antes de tudo o que acontecer na demonstração (ver ClientState.arrival).
    if (p && f && p.issuedAt) recordIssued(p, f, p.issuedAt, clock.nowMs() - 1);
    // Contas extra (decisão 97): aviso e SMS "Apólice emitida" de cada apólice já paga, na data em que foi paga.
    for (const x of s.policies) {
      if (x.id === SEED_POLICY_ID || !x.issuedAt) continue;
      const owner = s.farmers.find((y) => y.farmer.id === x.farmerId);
      if (owner) recordIssued(x, owner, x.issuedAt);
    }
  }

  function recordIssued(p: PolicyRec, f: FarmerRec, at: IsoDate, arrivalMs = Date.parse(at)) {
    s.arrival.set(`${p.id}:APOLICE_EMITIDA`, arrivalMs);
    s.notifications.push({
      id: `${p.id}:APOLICE_EMITIDA`,
      farmerId: f.farmer.id,
      kind: "APOLICE_EMITIDA",
      title: texts.issuedTitle,
      text: texts.issued(p.id, p.capital),
      at,
      read: false,
      policyId: p.id,
    });
    pushSms(s, f.farmer.phone, smsTexts.issued(p.id, p.capital, publishedParams().triggerMm), at, arrivalMs);
  }

  const now = () => clock.nowIso();
  const nowMs = () => clock.nowMs();

  function authenticate(token: string | null | undefined): FarmerRec | null {
    if (!token) return null;
    const sess = s.sessions.get(token);
    if (!sess) return null;
    if (realNow() - sess.lastSeen > SESSION_IDLE_MS) {
      s.sessions.delete(token);
      return null;
    }
    sess.lastSeen = realNow();
    return s.farmers.find((f) => f.farmer.id === sess.farmerId) ?? null;
  }

  function withFarmer<B>(token: string | null | undefined, fn: (f: FarmerRec) => BackendResult<B>) {
    const f = authenticate(token);
    return f ? fn(f) : unauthorized();
  }

  const subscriptionOpen = () => {
    const d = seasonDates();
    const t = nowMs();
    return t >= Date.parse(d.subscriptionOpen) && t <= Date.parse(d.subscriptionClose);
  };

  const windowClosed = () => {
    const d = seasonDates();
    return fail(
      409,
      "JANELA_FECHADA",
      `As adesões fecharam a ${ddmm(d.subscriptionClose)}. Para ser justo com todos, só se pode aderir antes da época das chuvas. A próxima campanha abre a ${ddmmyyyy(d.nextSubscriptionOpen)}.`,
      "RN-04",
    );
  };

  /** Prémio em Kz inteiros (RN-57): total = capital × taxa (por defeito); patrocinador = total × subsídio (por defeito). */
  function premiumFor(capital: Kz) {
    const p = publishedParams();
    const rateBp = Math.round(p.ratePct * 100);
    const total = Math.floor((capital * rateBp) / 10_000);
    const sponsor = Math.floor((total * Math.round(p.subsidyPct * 100)) / 10_000);
    return { total, sponsor, farmer: total - sponsor };
  }

  function history(): ActiveProduct["history"] {
    const p = publishedParams();
    const rain = product.backtest.seasonRainMm;
    const total = rain.length;
    // Distribui as épocas do backtest pelos anos (permutação fixa) com 195,3 mm em 2018/19.
    const firstYear = Y + 1 - total + 6; // 44 épocas: 1981/82 … 2024/25
    const at2018 = Y - firstYear;
    const seasons = rain
      .map((mm, i) => {
        const k = (at2018 + 7 * i) % total;
        const y = firstYear + k;
        return { k, season: `${y}/${String(y + 1).slice(2)}`, rainMm: mm, wouldPay: mm < p.triggerMm };
      })
      .sort((a, b) => a.k - b.k)
      .map(({ season, rainMm, wouldPay }) => ({ season, rainMm, wouldPay }));
    return { paidYears: seasons.filter((x) => x.wouldPay).length, totalYears: total, seasons };
  }

  /** Tabela "se chover X mm, recebe Y Kz": T e mais, 3 pontos intermédios arredondados a 10 mm, E e menos. */
  function payoutTable(capital: Kz): PayoutRow[] {
    const p = publishedParams();
    const T = p.triggerMm;
    const E = p.exitMm;
    const mids = [1, 2, 3].map((k) => Math.round((T - (k * (T - E)) / 4) / 10) * 10);
    const pay = (mm: number) => payoutKz(capital, mm, T, E, p.curve, p.curveSteps);
    // Nível (RN-14) com os cortes do motor do backend: até 25% leve, até 50% moderada, < 100% severa.
    const level = (kz: Kz): SeverityLevel => {
      const pct = capital > 0 ? kz / capital : 0;
      if (pct <= 0) return "SEM_EVENTO";
      if (pct >= 1) return "MAXIMA";
      return pct <= 0.25 ? "LEVE" : pct <= 0.5 ? "MODERADA" : "SEVERA";
    };
    const row = (mm: number, label: string): PayoutRow => ({ rainMm: mm, label, payout: pay(mm), severity: level(pay(mm)) });
    return [row(T, `${T} mm ou mais`), ...mids.map((mm) => row(mm, `${mm} mm`)), row(E, `${E} mm ou menos`)];
  }

  function capitalOptions(): Kz[] {
    const p = publishedParams();
    return [...new Set([p.capitalMin, p.capitalMax])];
  }

  function nextId(key: keyof ClientState["seq"], prefix: string) {
    s.seq[key] += 1;
    return `${prefix}${pad6(s.seq[key])}`;
  }

  /** Sinistro derivado: só existe depois da avaliação (fase RESULTADO). */
  function claimOf(p: PolicyRec): ClientClaim | null {
    const d = seasonDates();
    if (p.status !== "ACTIVA" || !p.farmerPaid || nowMs() < Date.parse(d.evaluationAt)) return null;
    const pr = publishedParams();
    const rainMm = seasonTotalMm();
    const amount = payoutKz(p.capital, rainMm, pr.triggerMm, pr.exitMm, pr.curve, pr.curveSteps);
    const paid = nowMs() >= Date.parse(d.payoutConfirmedAt);
    return {
      id: claimId(p.n),
      policyId: p.id,
      status: amount > 0 ? "APROVADO" : "SEM_PAGAMENTO",
      rainMm,
      amount,
      rule: "RN-53",
      payment:
        amount > 0
          ? {
              id: paymentId(p.n),
              status: paid ? "CONFIRMADO" : "ENVIADO",
              reference: paid ? p.payoutRef : null,
              at: paid ? d.payoutConfirmedAt : null,
            }
          : null,
    };
  }

  function toClientPolicy(p: PolicyRec): ClientPolicy {
    const pr = publishedParams();
    const d = seasonDates();
    const farm = s.farms.find((f) => f.id === p.farmId)!;
    const { farmerId: _omit, ...farmOut } = farm;
    void _omit;
    const t = nowMs();
    const active = p.status === "ACTIVA";
    const claim = claimOf(p);
    const inWindow = t >= Date.parse(d.windowStart) && t <= Date.parse(d.windowEnd);
    const afterWindow = t > Date.parse(d.windowEnd);
    const evaluated = t >= Date.parse(d.evaluationAt);
    return {
      id: p.id,
      status: p.status,
      productVersion: p.productVersion,
      // O mock do cliente só tem o produto A (seca · massango); a API devolve-os do produto congelado na apólice.
      crop: "massango",
      direction: "SECA",
      capital: p.capital,
      premium: { ...p.premium, farmerPaid: p.farmerPaid, sponsorPaid: false },
      farm: farmOut,
      windowStart: d.windowStart,
      windowEnd: d.windowEnd,
      triggerMm: pr.triggerMm,
      exitMm: pr.exitMm,
      primarySource: pr.primarySource,
      confirmationSource: pr.confirmationSource,
      issuedAt: p.issuedAt,
      acceptance: p.acceptance,
      timeline: [
        active
          ? { step: "APOLICE", state: "FEITO", at: p.issuedAt ?? undefined, label: "Apólice emitida" }
          : { step: "APOLICE", state: "ACTUAL", label: "Falta pagar o prémio" },
        {
          step: "MONITORIZACAO",
          state: !active ? "POR_FAZER" : afterWindow ? "FEITO" : inWindow ? "ACTUAL" : "POR_FAZER",
          at: d.windowEnd,
          label: "Época a decorrer",
        },
        {
          step: "AVALIACAO",
          state: !active ? "POR_FAZER" : evaluated ? "FEITO" : afterWindow ? "ACTUAL" : "POR_FAZER",
          at: evaluated ? d.evaluationAt : undefined,
          label: "Resultado",
        },
        {
          step: "PAGAMENTO",
          state: !claim ? "POR_FAZER" : claim.payment?.status === "CONFIRMADO" || !claim.amount ? "FEITO" : "ACTUAL",
          at: claim?.payment?.at ?? undefined,
          label: "Pagamento, se houver",
        },
      ],
    };
  }

  function derivedFor(farmerId: string): DerivedNotice[] {
    const T = publishedParams().triggerMm;
    return s.policies
      .filter((p) => p.farmerId === farmerId)
      .flatMap((p) => seasonNotices(p, T, claimOf(p), nowMs()));
  }

  function notificationsFor(farmerId: string): ClientNotification[] {
    const stored = s.notifications.filter((n) => n.farmerId === farmerId).map(({ farmerId: _f, ...n }) => (void _f, n));
    const derived = derivedFor(farmerId).map((n) => toNotification(n, false));
    return [...stored, ...derived]
      .map((n) => ({ ...n, read: s.readIds.has(n.id) }))
      .sort((a, b) => arrivalOf(s, b) - arrivalOf(s, a));
  }

  const findPolicy = (f: FarmerRec, id: string) => s.policies.find((p) => p.id === id && p.farmerId === f.farmer.id);

  /* ---------- C1 · Registo e OTP (RN-01) ---------- */

  function register(body: RegisterRequest): BackendResult<Farmer | Err> {
    const name = (body?.name ?? "").trim().replace(/\s+/g, " ");
    const phone = normalizePhone(body?.phone ?? "");
    const doc = (body?.documentId ?? "").trim();
    if (name.length < 3 || !name.includes(" "))
      return fail(422, "DADOS_INVALIDOS", "Escreva o nome completo (nome e apelido).", "RN-01");
    if (!isValidPhone(phone))
      return fail(422, "DADOS_INVALIDOS", "O número de telefone tem 9 algarismos e começa por 9.", "RN-01");
    if (!doc) return fail(422, "DADOS_INVALIDOS", "Escreva o número do documento de identificação.", "RN-01");
    if (s.farmers.some((f) => f.farmer.phone === phone))
      return fail(409, "TELEFONE_JA_REGISTADO", "Este número já tem conta. Entre com o código que enviamos por SMS.", "RN-01");
    const farmer: Farmer = {
      id: nextId("farmer", "AG-"),
      name,
      phone,
      documentMasked: maskDocument(doc),
      createdAt: now(),
    };
    s.farmers.push({ farmer, documentId: doc });
    return ok(farmer, 201);
  }

  function requestOtp(body: OtpRequest): BackendResult<OtpRequestResponse | Err> {
    const phone = normalizePhone(body?.phone ?? "");
    if (!isValidPhone(phone))
      return fail(422, "TELEFONE_INVALIDO", "O número de telefone tem 9 algarismos e começa por 9.", "RN-01");
    if (!s.farmers.some((f) => f.farmer.phone === phone))
      return fail(404, "TELEFONE_DESCONHECIDO", "Este número ainda não tem conta. Crie a conta primeiro.", "RN-01");
    const t = realNow();
    const locked = s.lockedUntil.get(phone) ?? 0;
    if (locked > t) {
      const retryInSec = Math.ceil((locked - t) / 1000);
      return fail(429, "OTP_BLOQUEADO", `Código errado ${OTP_MAX_ATTEMPTS} vezes. Peça outro código daqui a ${Math.ceil(retryInSec / 60)} minutos.`, "RN-01", { retryInSec });
    }
    const last = s.lastOtpAt.get(phone);
    if (last !== undefined && t - last < OTP_RESEND_MS) {
      const retryInSec = Math.ceil((OTP_RESEND_MS - (t - last)) / 1000);
      return fail(429, "REENVIO_CEDO", `Pode pedir outro código daqui a ${retryInSec} s.`, "RN-01", { retryInSec });
    }
    // Um código novo anula os anteriores.
    for (const o of s.otps.values()) if (o.phone === phone) o.done = true;
    const code = randomDigits(OTP_LENGTH);
    const id = `OTP-${randomHex(16)}`;
    s.otps.set(id, { id, phone, code, createdAt: t, expiresAt: t + OTP_TTL_MS, wrong: 0, done: false });
    s.lastOtpAt.set(phone, t);
    // O código vai SÓ para a caixa de SMS simulada; nunca na resposta.
    pushSms(s, phone, smsTexts.otp(code), now());
    return ok({
      requestId: id,
      // Relógio real (como a verificação), nunca o relógio simulado da demo: ver "Relógios" no topo.
      expiresAt: iso(Math.floor((t + OTP_TTL_MS) / 1000) * 1000),
      resendInSec: OTP_RESEND_MS / 1000,
      attemptsLeft: OTP_MAX_ATTEMPTS,
    });
  }

  function verifyOtp(body: OtpVerifyRequest): BackendResult<FarmerSession | Err> {
    const o = s.otps.get(body?.requestId ?? "");
    if (!o) return fail(404, "PEDIDO_DESCONHECIDO", "Peça um código novo.", "RN-01");
    const t = realNow();
    const locked = s.lockedUntil.get(o.phone) ?? 0;
    if (locked > t) {
      const retryInSec = Math.ceil((locked - t) / 1000);
      return fail(429, "OTP_BLOQUEADO", `Código errado ${OTP_MAX_ATTEMPTS} vezes. Peça outro código daqui a ${Math.ceil(retryInSec / 60)} minutos.`, "RN-01", { retryInSec });
    }
    if (o.done || t > o.expiresAt) return fail(410, "CODIGO_EXPIRADO", "O código expirou. Peça outro código.", "RN-01");
    if (String(body.code ?? "").trim() !== o.code) {
      o.wrong += 1;
      const attemptsLeft = OTP_MAX_ATTEMPTS - o.wrong;
      if (attemptsLeft <= 0) {
        o.done = true;
        s.lockedUntil.set(o.phone, t + OTP_LOCK_MS);
        return fail(429, "OTP_BLOQUEADO", `Código errado ${OTP_MAX_ATTEMPTS} vezes. Peça outro código daqui a ${OTP_LOCK_MS / MIN_MS} minutos.`, "RN-01", {
          retryInSec: OTP_LOCK_MS / 1000,
          attemptsLeft: 0,
        });
      }
      return fail(422, "CODIGO_ERRADO", `Código errado. Tem mais ${attemptsLeft} ${attemptsLeft === 1 ? "tentativa" : "tentativas"}.`, "RN-01", { attemptsLeft });
    }
    o.done = true;
    const rec = s.farmers.find((f) => f.farmer.phone === o.phone)!;
    const token = `cli_${randomHex(32)}`;
    s.sessions.set(token, { farmerId: rec.farmer.id, lastSeen: t });
    return ok({ token, expiresAt: iso(t + SESSION_IDLE_MS), farmer: rec.farmer });
  }

  function logout(token: string | null) {
    if (token) s.sessions.delete(token);
    return ok({ ok: true as const });
  }

  /* ---------- C2 · Lavra (RN-02, RN-03, RN-06) ---------- */

  const regions = (): BackendResult<CoverageRegion[]> => ok(COVERAGE_REGIONS);

  const listFarms = (token: string | null) =>
    withFarmer(token, (f) => ok(s.farms.filter((x) => x.farmerId === f.farmer.id).map(({ farmerId: _f, ...x }) => (void _f, x as Farm))));

  const createFarm = (token: string | null, body: FarmInput) =>
    withFarmer<Farm | Err>(token, (f) => {
      if (body?.crop !== "MASSANGO") return fail(422, "CULTURA_NAO_COBERTA", "Por agora só o massango está coberto.", "RN-03");
      const area = Number(body.areaHa);
      if (!Number.isFinite(area) || area < MIN_AREA_HA || area > MAX_AREA_HA)
        return fail(422, "AREA_INVALIDA", `A área tem de estar entre 0,25 e ${MAX_AREA_HA} ha.`, "RN-06");
      const lat = Number(body.lat);
      const lon = Number(body.lon);
      if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180)
        return fail(422, "COORDENADAS_INVALIDAS", "Coordenadas inválidas.", "RN-02");
      const municipio = municipioAt(lat, lon);
      if (!municipio)
        return fail(422, "FORA_DA_REGIAO", `Região ainda não coberta. Por agora o seguro só cobre ${COVERAGE_TEXT}.`, "RN-02");
      const farm: Farm = { id: nextId("farm", "LV-"), lat, lon, areaHa: area, crop: "MASSANGO", municipio, provincia: provinciaOf(municipio), pixel: pixelAt(lat, lon), createdAt: now() };
      s.farms.push({ ...farm, farmerId: f.farmer.id });
      return ok(farm, 201);
    });

  /* ---------- C3 · Produto e simulação (RN-07, RN-10 a RN-13) ---------- */

  function activeProduct(): BackendResult<ActiveProduct> {
    const ver = product.versions.find((v) => v.status === "PUBLICADA") ?? product.versions[0];
    const p = ver.params;
    const d = seasonDates();
    return ok({
      id: product.id,
      version: ver.version,
      crop: "MASSANGO",
      direction: "SECA", // produto A no mock do cliente
      capitalOptions: capitalOptions(),
      triggerMm: p.triggerMm,
      exitMm: p.exitMm,
      curve: p.curve,
      curveSteps: p.curveSteps,
      ratePct: p.ratePct,
      subsidyPct: p.subsidyPct,
      windowStart: d.windowStart,
      windowEnd: d.windowEnd,
      subscriptionOpen: d.subscriptionOpen,
      subscriptionClose: d.subscriptionClose,
      primarySource: p.primarySource,
      confirmationSource: p.confirmationSource,
      history: history(),
      demo: true,
    });
  }

  function quoteFor(f: FarmerRec, body: QuoteRequest): BackendResult<Quote | Err> {
    const farm = s.farms.find((x) => x.id === body?.farmId && x.farmerId === f.farmer.id);
    if (!farm) return fail(404, "LAVRA_DESCONHECIDA", "Registe a lavra antes de simular.", "RN-02");
    const capital = Number(body.capital);
    const pr = publishedParams();
    if (!Number.isInteger(capital) || capital < pr.capitalMin || capital > pr.capitalMax)
      return fail(422, "CAPITAL_INVALIDO", `Escolha um capital entre ${pr.capitalMin} e ${pr.capitalMax} Kz.`, "RN-07");
    if (!subscriptionOpen()) return windowClosed();
    const p = premiumFor(capital);
    const createdMs = nowMs();
    const validUntil = Math.min(createdMs + QUOTE_VALID_MS, Date.parse(seasonDates().subscriptionClose));
    const q: Quote = {
      id: nextId("quote", `SM-${Y}-`),
      farmId: farm.id,
      productVersion: PRODUCT_VERSION,
      capital,
      premium: { ...p, sponsorName: SPONSOR_NAME },
      triggerMm: pr.triggerMm,
      exitMm: pr.exitMm,
      table: payoutTable(capital),
      history: history(),
      validUntil: iso(Math.floor(validUntil / 1000) * 1000),
      createdAt: now(),
    };
    s.quotes.push({ ...q, farmerId: f.farmer.id });
    return ok(q, 201);
  }

  const createQuote = (token: string | null, body: QuoteRequest) => withFarmer(token, (f) => quoteFor(f, body));

  const getQuote = (token: string | null, id: string) =>
    withFarmer<Quote | Err>(token, (f) => {
      const q = s.quotes.find((x) => x.id === id && x.farmerId === f.farmer.id);
      if (!q) return fail(404, "SIMULACAO_DESCONHECIDA", "Simulação não encontrada.", "RN-13");
      const { farmerId: _f, ...out } = q;
      void _f;
      return ok(out);
    });

  /* ---------- C4 · Condições, aceitação e pagamento (RN-04, RN-05, RN-20 a RN-22) ---------- */

  function currentTerms(): BackendResult<Terms> {
    const p = publishedParams();
    return ok({
      version: TERMS_VERSION,
      sections: [
        { id: "o-que-paga", title: "O que paga", body: `Dinheiro quando a chuva na sua zona fica ${paySide(MOCK_DIRECTION)} de ${p.triggerMm} mm entre ${mdShort(p.windowStart)} e ${mdShort(p.windowEnd)}. Até ${formatKz(p.capitalMax)}.` },
        { id: "como-medimos", title: "Como medimos", body: "Juntamos a estação do INAMET mais próxima e o satélite no ponto da sua lavra. Outra fonte, independente, confirma." },
        { id: "quando-recebe", title: "Quando recebe", body: `Depois de ${mdShort(p.windowEnd)}, até 10 dias depois, no seu telemóvel (Unitel Money). Se antes disso já for certo que vai receber, pagamos uma parte como adiantamento. Recebe SMS com o valor.` },
        { id: "quando-nao-recebe", title: "Quando não recebe", body: `${noPay(MOCK_DIRECTION, p.triggerMm)} Pragas, doenças, cheias, roubo e gado não estão cobertos.` },
        { id: "risco-de-base", title: "Pode não coincidir com a sua lavra", body: "Medimos a chuva da zona. Se perder a colheita e não receber, pode reclamar e o caso é analisado." },
      ],
    });
  }

  function acceptFor(f: FarmerRec, quoteId: string, body: AcceptQuoteRequest): BackendResult<ClientPolicy | Err> {
    const q = s.quotes.find((x) => x.id === quoteId && x.farmerId === f.farmer.id);
    if (!q) return fail(404, "SIMULACAO_DESCONHECIDA", "Simulação não encontrada.", "RN-13");
    if (nowMs() > Date.parse(q.validUntil))
      return fail(410, "SIMULACAO_EXPIRADA", "Esta simulação expirou. As simulações valem 7 dias. Faça uma nova.", "RN-13");
    if (!subscriptionOpen()) return windowClosed();
    if (body?.termsVersion !== TERMS_VERSION)
      return fail(422, "CONDICOES_DESACTUALIZADAS", "As condições mudaram. Leia a versão actual antes de aceitar.", "RN-20");
    const dup = s.policies.find((p) => p.farmId === q.farmId && p.season === SEASON && p.status !== "CANCELADA");
    if (dup)
      return fail(409, "APOLICE_DUPLICADA", `Esta lavra já está protegida. Já existe a apólice ${dup.id} para esta lavra nesta campanha.`, "RN-05", {
        policyId: dup.id,
      });
    s.seq.policy += 1;
    s.seq.payoutRef += 1;
    const n = s.seq.policy;
    const rec: PolicyRec = {
      n,
      id: policyId(n),
      farmerId: f.farmer.id,
      farmId: q.farmId,
      quoteId: q.id,
      season: SEASON,
      status: "PENDENTE_PAGAMENTO",
      productVersion: q.productVersion,
      capital: q.capital,
      premium: { total: q.premium.total, farmer: q.premium.farmer, sponsor: q.premium.sponsor },
      farmerPaid: false,
      issuedAt: null,
      acceptance: { at: now(), termsVersion: body.termsVersion },
      payoutRef: `P-${78000 + s.seq.payoutRef}`,
    };
    s.policies.push(rec);
    return ok(toClientPolicy(rec), 201);
  }

  const acceptQuote = (token: string | null, quoteId: string, body: AcceptQuoteRequest) =>
    withFarmer(token, (f) => acceptFor(f, quoteId, body));

  function payFor(f: FarmerRec, id: string, body: PremiumPaymentRequest): BackendResult<PremiumPayment | Err> {
    const p = findPolicy(f, id);
    if (!p) return notFound("Apólice");
    if (p.farmerPaid) return fail(409, "PREMIO_JA_PAGO", "O prémio desta apólice já está pago.", "RN-21");
    if (body?.method !== "UNITEL_MONEY") return fail(422, "METODO_INVALIDO", "Por agora só é possível pagar com Unitel Money.", "RN-21");
    const wallet = normalizePhone(body.walletPhone ?? "");
    if (!isValidPhone(wallet)) return fail(422, "CARTEIRA_INVALIDA", "O número da carteira tem 9 algarismos e começa por 9.", "RN-21");
    if (!subscriptionOpen()) return windowClosed();
    const at = now();
    if (wallet.endsWith(FAILING_WALLET_SUFFIX)) {
      // Falha determinística para demonstrar o estado de erro (decisão 43). A apólice fica por pagar.
      const failed = { policyId: p.id, status: "FALHADO" as const, amount: p.premium.farmer, reference: null, failureReason: "Saldo insuficiente na carteira Unitel Money (simulado). Não foi descontado nenhum dinheiro." };
      s.premiumPayments.push({ ...failed, at });
      return ok(failed);
    }
    s.seq.ref += 1;
    const paid: PremiumPayment = { policyId: p.id, status: "CONFIRMADO", amount: p.premium.farmer, reference: `P-${61123 + s.seq.ref}` };
    s.premiumPayments.push({ ...paid, at });
    Object.assign(p, { status: "ACTIVA", farmerPaid: true, issuedAt: at });
    recordIssued(p, f, at);
    return ok(paid);
  }

  const payPremium = (token: string | null, id: string, body: PremiumPaymentRequest) =>
    withFarmer(token, (f) => payFor(f, id, body));

  /* ---------- C5 · Apólices ---------- */

  const listPolicies = (token: string | null) =>
    withFarmer(token, (f) =>
      ok(
        s.policies
          .filter((p) => p.farmerId === f.farmer.id)
          .sort((a, b) => b.n - a.n)
          .map(toClientPolicy),
      ),
    );

  const getPolicy = (token: string | null, id: string) =>
    withFarmer<ClientPolicy | Err>(token, (f) => {
      const p = findPolicy(f, id);
      return p ? ok(toClientPolicy(p)) : notFound("Apólice");
    });

  /* ---------- C6 · Chuva ---------- */

  const policyIndex = (token: string | null, id: string) =>
    withFarmer<RainIndex | Err>(token, (f) => {
      const p = findPolicy(f, id);
      if (!p) return notFound("Apólice");
      const pr = publishedParams();
      return ok(rainIndexAt(p.id, nowMs(), pr.triggerMm, pr.exitMm));
    });

  /* ---------- C7 · Avisos e indemnização ---------- */

  const policyClaims = (token: string | null, id: string) =>
    withFarmer<ClientClaim[] | Err>(token, (f) => {
      const p = findPolicy(f, id);
      if (!p) return notFound("Apólice");
      const c = claimOf(p);
      return ok(c ? [c] : []);
    });

  const listNotifications = (token: string | null) => withFarmer(token, (f) => ok(notificationsFor(f.farmer.id)));

  const markNotificationsRead = (token: string | null, body: NotificationsReadRequest = {}) =>
    withFarmer(token, (f) => {
      const visible = notificationsFor(f.farmer.id);
      const ids = body?.ids ?? visible.map((n) => n.id);
      let updated = 0;
      for (const id of ids)
        if (visible.some((n) => n.id === id) && !s.readIds.has(id)) {
          s.readIds.add(id);
          updated += 1;
        }
      return ok({ updated, unread: visible.filter((n) => !s.readIds.has(n.id)).length });
    });

  /* ---------- C8 · Reclamação (RN-84) ---------- */

  const createComplaint = (token: string | null, body: ComplaintRequest) =>
    withFarmer<Complaint | Err>(token, (f) => {
      const p = findPolicy(f, body?.policyId ?? "");
      if (!p) return notFound("Apólice");
      const text = (body.text ?? "").trim();
      if (text.length < MIN_COMPLAINT_CHARS)
        return fail(422, "TEXTO_CURTO", `Explique em poucas palavras o que aconteceu (pelo menos ${MIN_COMPLAINT_CHARS} letras).`, "RN-84");
      const createdAt = now();
      const answerBy = iso(Date.parse(createdAt) + COMPLAINT_ANSWER_MS);
      if (s.seq.complaint === 0) s.seq.complaint = 100; // não colidir com RC-2019-000004 do O1
      const c: Complaint = { id: nextId("complaint", `RC-${Y + 1}-`), policyId: p.id, status: "EM_ANALISE", createdAt, answerBy };
      s.complaints.push({ ...c, farmerId: f.farmer.id, reason: body.reason ?? null, text });
      s.notifications.push({
        id: `${c.id}:RECLAMACAO`,
        farmerId: f.farmer.id,
        kind: "RECLAMACAO",
        title: texts.complaintTitle,
        text: texts.complaint(ddmmyyyy(answerBy)),
        at: createdAt,
        read: false,
        policyId: p.id,
      });
      pushSms(s, f.farmer.phone, smsTexts.fromNotice(texts.complaint(ddmmyyyy(answerBy))), createdAt);
      return ok(c, 201);
    });

  /* ---------- SMS simulado e relógio do cliente (só mock) ---------- */

  function smsInbox(phone: string): BackendResult<SmsMessage[]> {
    const p = normalizePhone(phone ?? "");
    const f = s.farmers.find((x) => x.farmer.phone === p);
    const derived: SmsMessage[] = f
      ? derivedFor(f.farmer.id).map((n) => ({ id: `SMS-${n.id}`, to: p, text: smsTexts.fromNotice(n.text), at: n.at, simulated: true as const }))
      : [];
    return ok(inboxFor(s, p, derived));
  }

  const getClientClock = (): BackendResult<ClientDemoClock> => ok(clock.get());

  function setClientClock(body: ClientDemoClockRequest): BackendResult<ClientDemoClock | Err> {
    if (body?.phase) {
      if (!["ADESAO", "EPOCA", "RESULTADO"].includes(body.phase)) return fail(422, "FASE_INVALIDA", "Fase desconhecida.");
      clock.setPhase(body.phase);
    } else if (body?.date) {
      if (Number.isNaN(Date.parse(body.date))) return fail(422, "DATA_INVALIDA", "Data inválida.");
      clock.setDate(body.date);
    } else return fail(422, "PEDIDO_INVALIDO", "Indique a fase ou a data.");
    return ok(clock.get());
  }

  /* ---------- USSD ---------- */

  function ussd(req: UssdRequest): BackendResult<string> {
    const text = runUssd(req, {
      realNow,
      sessions: s.ussdSessions,
      lastCapital: s.ussdCapital,
      farmerByPhone: (phone) => s.farmers.find((f) => f.farmer.phone === phone) ?? null,
      capitalOptions,
      premiumFor,
      triggerMm: () => publishedParams().triggerMm,
      direction: () => MOCK_DIRECTION,
      windowMonths: windowMonthsLabel,
      windowEnd: () => mdShort(publishedParams().windowEnd),
      subscriptionOpen,
      subscriptionCloseLabel: () => ddmm(seasonDates().subscriptionClose),
      nextOpenLabel: () => ddmm(seasonDates().nextSubscriptionOpen),
      latestFarm: (f) => [...s.farms].reverse().find((x) => x.farmerId === f.farmer.id) ?? null,
      policyForFarm: (farmId) => s.policies.find((p) => p.farmId === farmId && p.season === SEASON && p.status !== "CANCELADA") ?? null,
      latestPolicy: (f) => {
        const mine = s.policies.filter((p) => p.farmerId === f.farmer.id).sort((a, b) => b.n - a.n);
        return mine.find((p) => p.status === "ACTIVA") ?? mine[0] ?? null;
      },
      adhere: (f, farmId, capital) => {
        const q = quoteFor(f, { farmId, capital });
        if (q.status >= 400) return { ok: false, code: (q.body as { code: string }).code };
        const a = acceptFor(f, (q.body as Quote).id, { termsVersion: TERMS_VERSION });
        if (a.status >= 400) return { ok: false, code: (a.body as { code: string }).code };
        return payPolicy(f, (a.body as ClientPolicy).id);
      },
      payPolicy: (f, id) => payPolicy(f, id),
      phase: () => phaseFor(nowMs()),
      rain: (id) => {
        const pr = publishedParams();
        return rainIndexAt(id, nowMs(), pr.triggerMm, pr.exitMm);
      },
      claim: (p) => claimOf(p),
      premiumPaidRef: (id) => s.premiumPayments.find((x) => x.policyId === id && x.status === "CONFIRMADO")?.reference ?? null,
    });
    return { status: 200, body: text, contentType: "text/plain" };
  }

  /** Pagamento do prémio pelo USSD: debita a carteira do próprio telefone. */
  function payPolicy(f: FarmerRec, id: string): { ok: boolean; code?: string } {
    const r = payFor(f, id, { method: "UNITEL_MONEY", walletPhone: f.farmer.phone });
    if (r.status >= 400) return { ok: false, code: (r.body as { code: string }).code };
    return (r.body as PremiumPayment).status === "CONFIRMADO" ? { ok: true } : { ok: false, code: "PAGAMENTO_FALHADO" };
  }

  /* ---------- Repor ---------- */

  function reset() {
    s = createState();
    clock.setPhase("ADESAO");
    seedNotices();
  }

  return {
    // sessão
    authenticate: (token: string | null | undefined) => authenticate(token)?.farmer ?? null,
    register,
    requestOtp,
    verifyOtp,
    logout,
    // lavra
    regions,
    listFarms,
    createFarm,
    // simulação
    activeProduct,
    createQuote,
    getQuote,
    // adesão
    currentTerms,
    acceptQuote,
    payPremium,
    // apólice, chuva, avisos
    listPolicies,
    getPolicy,
    policyIndex,
    policyClaims,
    listNotifications,
    markNotificationsRead,
    createComplaint,
    // canais simulados e demo
    ussd,
    smsInbox,
    getClientClock,
    setClientClock,
    reset,
    /** Só para testes e ferramentas de demo: estado interno (não expor pela API). */
    _state: () => s,
  };
}

export type ClientBackend = ReturnType<typeof createClientBackend>;
