import type {
  AcceptQuoteRequest,
  ClientDemoClockRequest,
  ComplaintRequest,
  FarmInput,
  NotificationsReadRequest,
  OtpRequest,
  OtpVerifyRequest,
  PremiumPaymentRequest,
  QuoteRequest,
  RegisterRequest,
  UssdRequest,
} from "@shared/types";
import { clientBackend as be, type BackendResult } from "@shared/mocks/cliente";

/**
 * Transporte do modo demonstração (EXPO_PUBLIC_API_MOCKING=enabled): o mesmo papel do MSW na web
 * (src/mocks/handlers-cliente.ts). Traduz método + caminho → função do backend fictício partilhado
 * (`@shared/mocks/cliente`) e devolve status + corpo, como a API real. Estado só em memória:
 * recarregar a app repõe a demonstração (e a sessão guardada deixa de valer → 401 → Entrar).
 * Sem imports de React Native: o script `scripts/smoke-mock.ts` corre-o em Node.
 * `crypto.getRandomValues` (OTP e tokens do mock) é ligado no arranque por `ensureCrypto()`.
 */
export interface TransportRequest {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  /** Caminho relativo à base, com query (ex.: "/sms/inbox?phone=923456123"). */
  path: string;
  body?: unknown;
  token?: string | null;
}

export interface TransportResponse {
  status: number;
  body: unknown;
  contentType?: "application/json" | "text/plain";
}

type Ctx = { token: string | null; body: unknown; params: string[]; query: URLSearchParams };
type Route = [TransportRequest["method"], RegExp, (c: Ctx) => BackendResult];

const b = <T>(c: Ctx) => (c.body ?? {}) as T;

const ROUTES: Route[] = [
  /* C1 */
  ["POST", /^\/auth\/register$/, (c) => be.register(b<RegisterRequest>(c))],
  ["POST", /^\/auth\/otp\/request$/, (c) => be.requestOtp(b<OtpRequest>(c))],
  ["POST", /^\/auth\/otp\/verify$/, (c) => be.verifyOtp(b<OtpVerifyRequest>(c))],
  /* C2 */
  ["GET", /^\/farms\/regions$/, () => be.regions()],
  ["GET", /^\/farms$/, (c) => be.listFarms(c.token)],
  ["POST", /^\/farms$/, (c) => be.createFarm(c.token, b<FarmInput>(c))],
  /* C3 */
  ["GET", /^\/products\/active$/, () => be.activeProduct()],
  ["POST", /^\/quotes$/, (c) => be.createQuote(c.token, b<QuoteRequest>(c))],
  ["GET", /^\/quotes\/([^/]+)$/, (c) => be.getQuote(c.token, c.params[0])],
  /* C4 */
  ["GET", /^\/terms\/current$/, () => be.currentTerms()],
  ["POST", /^\/quotes\/([^/]+)\/accept$/, (c) => be.acceptQuote(c.token, c.params[0], b<AcceptQuoteRequest>(c))],
  ["POST", /^\/policies\/([^/]+)\/premium-payment$/, (c) => be.payPremium(c.token, c.params[0], b<PremiumPaymentRequest>(c))],
  /* C5–C7 */
  ["GET", /^\/policies$/, (c) => be.listPolicies(c.token)],
  ["GET", /^\/policies\/([^/]+)$/, (c) => be.getPolicy(c.token, c.params[0])],
  ["GET", /^\/policies\/([^/]+)\/index$/, (c) => be.policyIndex(c.token, c.params[0])],
  ["GET", /^\/policies\/([^/]+)\/claims$/, (c) => be.policyClaims(c.token, c.params[0])],
  ["GET", /^\/notifications$/, (c) => be.listNotifications(c.token)],
  ["POST", /^\/notifications\/read$/, (c) => be.markNotificationsRead(c.token, b<NotificationsReadRequest>(c))],
  /* C8 */
  ["POST", /^\/complaints$/, (c) => be.createComplaint(c.token, b<ComplaintRequest>(c))],
  /* USSD e SMS simulados, relógio da demo (só mock) */
  ["POST", /^\/ussd\/session$/, (c) => be.ussd(b<UssdRequest>(c))],
  ["GET", /^\/sms\/inbox$/, (c) => be.smsInbox(c.query.get("phone") ?? "")],
  ["GET", /^\/demo\/client-clock$/, () => be.getClientClock()],
  ["POST", /^\/demo\/client-clock$/, (c) => be.setClientClock(b<ClientDemoClockRequest>(c))],
];

/** Latência curta para os estados de carregamento serem visíveis (como o MSW na web). */
const latency = (req: TransportRequest) =>
  req.path.includes("premium-payment") ? 800 : req.method === "GET" ? 120 : 250;

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function mockTransport(req: TransportRequest): Promise<TransportResponse> {
  const [pathname, search = ""] = req.path.split("?");
  const path = decodeURI(pathname);
  for (const [method, re, handler] of ROUTES) {
    if (method !== req.method) continue;
    const m = re.exec(path);
    if (!m) continue;
    await wait(latency(req));
    // Corpo copiado como numa ida e volta HTTP: os ecrãs nunca partilham objectos com o estado do mock.
    const body = req.body === undefined ? undefined : JSON.parse(JSON.stringify(req.body));
    const r = handler({ token: req.token ?? null, body, params: m.slice(1).map(decodeURIComponent), query: new URLSearchParams(search) });
    const out = r.contentType === "text/plain" ? r.body : JSON.parse(JSON.stringify(r.body ?? null));
    return { status: r.status, body: out, contentType: r.contentType ?? "application/json" };
  }
  return { status: 404, body: { code: "ROTA_DESCONHECIDA", message: `Rota desconhecida: ${req.method} ${path}` } };
}
