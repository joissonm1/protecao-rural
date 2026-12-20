/**
 * Gateway para o backend real: recebe um pedido no contrato do front (o mesmo que o MSW e o mock da app
 * serviam) e responde com os tipos de `src/types`, chamando as rotas reais de ../protecao-rural-backend.
 *
 * - Web: `src/lib/api/client.ts` passa-o como `fetch` do openapi-fetch (o backend fica atrás do rewrite
 *   `/backend` do Next, na mesma origem).
 * - App Expo: `mobile/src/api/client.ts` usa-o como transporte (EXPO_PUBLIC_API_URL).
 *
 * TS puro: sem React, DOM ou pacotes (a app lê este ficheiro por `@shared`).
 */
import type { DecisionRequest, FailureKind, LoginRequest, ProductParams } from "../../../types";
import * as C from "./client";
import { GatewayError, createBackend, type GatewayRequest, type GatewayResponse } from "./http";
import * as O from "./outlook";
import * as P from "./portal";
import type { Raw } from "./product";
import { IdMap } from "./util";

export { GatewayError } from "./http";
export type { GatewayRequest, GatewayResponse } from "./http";

type Ctx = C.Ctx & P.PortalCtx;
type Handler = (ctx: Ctx, m: { params: string[]; query: URLSearchParams; body: Raw }) => Promise<unknown>;
type Route = [GatewayRequest["method"], RegExp, Handler, "text"?];

const ID = "([^/]+)";
const r = (s: string) => new RegExp(`^${s.replace(/\{id\}/g, ID).replace(/\{v\}/g, ID)}$`);
const qs = (q: URLSearchParams) => Object.fromEntries(q.entries());

const ROUTES: Route[] = [
  /* Sessão */
  ["POST", r("/auth/login"), (c, m) => P.login(c, m.body as LoginRequest)],
  ["GET", r("/me"), (c) => P.me(c)],

  /* Cliente C1–C8 */
  ["POST", r("/auth/register"), (c, m) => C.register(c, m.body as never)],
  ["POST", r("/auth/otp/request"), (c, m) => C.requestOtp(c, m.body as never)],
  ["POST", r("/auth/otp/verify"), (c, m) => C.verifyOtp(c, m.body as never)],
  ["GET", r("/farms/regions"), async () => C.regions()],
  ["GET", r("/farms/crops"), (c, m) => C.crops(c, m.query.get("province"))],
  ["GET", r("/farms"), (c) => C.farms(c)],
  ["POST", r("/farms"), (c, m) => C.createFarm(c, m.body as never)],
  ["GET", r("/products/active"), (c, m) => C.activeProduct(c, m.query.get("farm_id"), m.query.get("product_id"))],
  ["POST", r("/quotes"), (c, m) => C.createQuote(c, m.body as never)],
  ["GET", r("/quotes/{id}"), (c, m) => C.quote(c, m.params[0])],
  ["GET", r("/terms/current"), (c) => C.terms(c)],
  ["POST", r("/quotes/{id}/accept"), (c, m) => C.acceptQuote(c, m.params[0], m.body as never)],
  ["POST", r("/policies/{id}/premium-payment"), (c, m) => C.payPremium(c, m.params[0], m.body as never)],
  ["GET", r("/policies"), (c) => C.policies(c)],
  ["GET", r("/policies/{id}"), (c, m) => C.policy(c, m.params[0])],
  ["GET", r("/policies/{id}/index"), (c, m) => C.rainIndex(c, m.params[0])],
  ["GET", r("/policies/{id}/rain-outlook"), (c, m) => O.clientOutlook(c, m.params[0])],
  ["GET", r("/policies/{id}/pdf-link"), (c, m) => C.policyPdfLink(c, m.params[0])],
  ["GET", r("/policies/{id}/explanation"), (c, m) => C.policyExplanation(c, m.params[0])],
  ["GET", r("/policies/{id}/claims"), (c, m) => C.policyClaims(c, m.params[0])],
  ["GET", r("/notifications"), (c) => C.notifications(c)],
  ["POST", r("/notifications/read"), (c, m) => C.markRead(c, (m.body as { ids?: string[] }).ids)],
  ["POST", r("/complaints"), (c, m) => C.complaint(c, m.body as never)],
  ["POST", r("/ussd/session"), (c, m) => C.ussd(c, m.body as never), "text"],
  ["POST", r("/public/verify-receipt"), (c, m) => C.verifyReceipt(c, m.body)],
  ["GET", r("/sms/inbox"), (c, m) => C.smsInbox(c, m.query.get("phone") ?? "")],
  ["PATCH", r("/me"), (c, m) => C.updateProfile(c, m.body as never)],
  ["GET", r("/announcements"), (c) => C.announcements(c)],

  /* Gestor G2–G10 */
  ["GET", r("/admin/dashboard"), (c) => P.dashboard(c)],
  ["GET", r("/admin/portfolio/rain-outlook"), (c) => O.portfolioOutlook(c)],
  ["GET", r("/admin/policies/{id}/rain-outlook"), (c, m) => O.portalOutlook(c, m.params[0])],
  ["GET", r("/admin/sources/rain-outlook"), (c) => O.sourcesOutlook(c)],
  ["GET", r("/admin/products"), (c) => P.products(c)],
  ["GET", r("/admin/products/{id}"), (c, m) => P.product(c, m.params[0])],
  ["POST", r("/admin/products/{id}/versions"), (c, m) => P.createVersion(c, m.params[0], m.body as ProductParams)],
  ["PUT", r("/admin/products/{id}/versions/{v}"), (c, m) => P.createVersion(c, m.params[0], m.body as ProductParams)],
  ["POST", r("/admin/products/{id}/versions/{v}/publish"), (c, m) => P.publishVersion(c, m.params[0], m.params[1])],
  ["GET", r("/admin/policies/summary"), (c, m) => P.policiesSummary(c, qs(m.query))],
  ["GET", r("/admin/policies"), (c, m) => P.policies(c, qs(m.query))],
  ["GET", r("/admin/policies/{id}"), (c, m) => P.policy(c, m.params[0])],
  ["GET", r("/admin/claims"), (c, m) => P.claims(c, qs(m.query))],
  ["GET", r("/admin/claims/{id}"), (c, m) => P.claim(c, m.params[0])],
  ["GET", r("/admin/payments"), (c, m) => P.payments(c, qs(m.query))],
  ["POST", r("/admin/payments/{id}/retry"), (c, m) => P.retryPayment(c, m.params[0])],
  ["GET", r("/admin/sources"), (c) => P.sources(c)],
  ["GET", r("/admin/jobs"), (c) => P.jobs(c)],
  ["POST", r("/admin/jobs/{code}/run"), (c, m) => P.runJob(c, m.params[0])],
  ["GET", r("/admin/sources/comparison"), (c) => P.comparison(c)],
  ["GET", r("/admin/sources/hierarchy"), (c) => P.hierarchy(c)],
  ["GET", r("/admin/observations"), (c, m) => P.observations(c, qs(m.query))],
  ["POST", r("/admin/observations/ingest"), (c, m) => P.ingest(c, m.body as never)],
  ["POST", r("/admin/evaluations/run"), (c, m) => P.runEvaluation(c, m.body as never)],
  ["GET", r("/admin/indicators"), (c) => P.indicators(c)],
  ["GET", r("/admin/quadrants"), (c, m) => P.quadrants(c, qs(m.query))],
  ["GET", r("/admin/second-opinion/flags"), (c, m) => P.secondOpinion(c, qs(m.query))],
  ["GET", r("/admin/portfolio/stress"), (c, m) => P.stress(c, qs(m.query))],
  ["GET", r("/admin/land-use"), (c, m) => P.landUse(c, m.query.get("farm_id") ?? "")],
  ["GET", r("/admin/stations/precipitation"), (c, m) => P.stationPrecipitation(c, m.query.get("province") ?? "")],
  ["GET", r("/admin/farm-profile"), (c, m) => P.farmProfile(c, m.query.get("farm_id") ?? "")],
  ["GET", r("/catalog/products"), (c) => P.catalogItems(c)],
  ["GET", r("/admin/audit"), (c, m) => P.audit(c, qs(m.query))],
  ["GET", r("/admin/announcements"), (c) => P.adminAnnouncements(c)],
  ["POST", r("/admin/announcements"), (c, m) => P.createAnnouncement(c, m.body as never)],
  ["PATCH", r("/admin/announcements/{id}"), (c, m) => P.updateAnnouncement(c, m.params[0], m.body as never)],
  ["DELETE", r("/admin/announcements/{id}"), (c, m) => P.deleteAnnouncement(c, m.params[0])],
  ["GET", r("/admin/audit/verify"), (c) => P.auditVerify(c)],

  /* Operador O1–O2 */
  ["GET", r("/ops/exceptions"), (c, m) => P.exceptions(c, qs(m.query))],
  ["GET", r("/ops/exceptions/{id}"), (c, m) => P.exception(c, m.params[0])],
  ["POST", r("/ops/exceptions/{id}/decision"), (c, m) => P.decide(c, m.params[0], m.body as DecisionRequest)],

  /* Demonstração G9 */
  ["GET", r("/demo/clock"), (c) => P.clock(c)],
  ["POST", r("/demo/clock"), (c, m) => P.setClock(c, m.body as never)],
  ["POST", r("/demo/replay"), (c, m) => P.startReplay(c, m.body as never)],
  ["GET", r("/demo/replay/status"), (c) => P.replayStatus(c)],
  ["POST", r("/demo/failures"), (c, m) => P.injectFailure(c, m.body as { kind: FailureKind })],
  ["POST", r("/demo/reset"), (c) => P.reset(c)],
  ["GET", r("/demo/sms-outbox"), (c) => P.smsOutbox(c)],
  ["GET", r("/demo/product"), (c) => P.demoProduct(c)],
];

/**
 * Onde guardar os avisos já lidos. O backend não tem rota para os marcar, por isso o front guarda os ids
 * neste dispositivo (app: AsyncStorage; web: localStorage). Sem isto, voltavam a aparecer por ler ao reabrir.
 */
export interface ReadStore {
  load(): Promise<string[]>;
  save(ids: string[]): Promise<void>;
}

/** Ids de avisos guardados no máximo (os mais recentes). */
const MAX_READ = 500;

export interface Gateway {
  handle(req: GatewayRequest): Promise<GatewayResponse>;
}

/**
 * @param baseUrl base do backend com /api/v1 (ex.: "http://192.168.0.117:4000/api/v1" ou "/backend/api/v1").
 * @param fetchImpl `fetch` a usar (a web passa o nativo, para não entrar em ciclo com o openapi-fetch).
 */
export function createGateway(baseUrl: string, fetchImpl?: typeof fetch, opts: { readStore?: ReadStore; ussd?: C.Ctx["ussd"] } = {}): Gateway {
  const be = createBackend(baseUrl, fetchImpl);
  const ids = new IdMap();
  const readNotices = new Set<string>();
  let readLoaded: Promise<void> | null = null;
  const loadRead = () =>
    (readLoaded ??= (opts.readStore?.load() ?? Promise.resolve([]))
      .then((list) => list.forEach((id) => readNotices.add(id)))
      .catch(() => undefined));
  const saveRead = () => void opts.readStore?.save([...readNotices].slice(-MAX_READ)).catch(() => undefined);
  let catalogCache: { at: number; data: Raw[] } | null = null;
  const catalog = async () => {
    if (catalogCache && Date.now() - catalogCache.at < 60_000) return catalogCache.data;
    const data = await be.get<Raw[]>("/catalog/products");
    catalogCache = { at: Date.now(), data };
    return data;
  };

  return {
    async handle(req) {
      const [rawPath, search = ""] = req.path.split("?");
      const path = rawPath.replace(/\/$/, "") || "/";
      for (const [method, re, fn, kind] of ROUTES) {
        if (method !== req.method) continue;
        const match = re.exec(path);
        if (!match) continue;
        await loadRead();
        const ctx: Ctx = { be, ids, token: req.token ?? null, catalog, readNotices, saveRead, ussd: opts.ussd };
        try {
          const body = await fn(ctx, {
            params: match.slice(1).map(decodeURIComponent),
            query: new URLSearchParams(search),
            body: (req.body ?? {}) as Raw,
          });
          return kind === "text" ? { status: 200, body, contentType: "text/plain" } : { status: 200, body, contentType: "application/json" };
        } catch (e) {
          if (e instanceof GatewayError) return { status: e.status, body: e.body, contentType: "application/json" };
          return { status: 500, body: { code: "ERRO_INTERNO", message: "Alguma coisa correu mal. Tente de novo." }, contentType: "application/json" };
        }
      }
      return { status: 404, body: { code: "ROTA_INEXISTENTE", message: "Esta funcionalidade ainda não está disponível." }, contentType: "application/json" };
    },
  };
}
