/**
 * Fachada MSW do backend fictício do cliente (src/mocks/cliente). Só traduz pedido → função → resposta.
 * Rotas do cliente exigem `Authorization: Bearer <token>` emitido por POST /auth/otp/verify (401 sem ele).
 * Públicas: registo e OTP, regiões, produto activo, condições, USSD, caixa de SMS e relógio do cliente.
 */
import { http, HttpResponse, delay } from "msw";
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
} from "@/types";
import { API_BASE } from "@/lib/api/config";
import { DEMO_MODE } from "@/lib/demo-mode";
import { clientBackend as be, type BackendResult } from "./cliente";

const url = (path: string) => `${API_BASE}${path}`;
const LATENCY_MS = 250;

const send = (r: BackendResult) =>
  r.contentType === "text/plain"
    ? new HttpResponse(String(r.body), { status: r.status, headers: { "Content-Type": "text/plain; charset=utf-8" } })
    : HttpResponse.json(r.body as object, { status: r.status });

const bearer = (req: Request) => {
  const h = req.headers.get("Authorization") ?? "";
  return h.startsWith("Bearer ") ? h.slice(7) : null;
};

async function json<T>(req: Request): Promise<T> {
  try {
    return (await req.json()) as T;
  } catch {
    return {} as T;
  }
}

export const clienteHandlers = [
  /* C1 · Registo e OTP */
  http.post(url("/auth/register"), async ({ request }) => {
    await delay(LATENCY_MS);
    return send(be.register(await json<RegisterRequest>(request)));
  }),
  http.post(url("/auth/otp/request"), async ({ request }) => {
    await delay(LATENCY_MS);
    return send(be.requestOtp(await json<OtpRequest>(request)));
  }),
  http.post(url("/auth/otp/verify"), async ({ request }) => {
    await delay(LATENCY_MS);
    return send(be.verifyOtp(await json<OtpVerifyRequest>(request)));
  }),

  /* C2 · Lavra */
  http.get(url("/farms/regions"), () => send(be.regions())),
  http.get(url("/farms"), ({ request }) => send(be.listFarms(bearer(request)))),
  http.post(url("/farms"), async ({ request }) => {
    await delay(LATENCY_MS);
    return send(be.createFarm(bearer(request), await json<FarmInput>(request)));
  }),

  /* C3 · Simulação */
  http.get(url("/products/active"), () => send(be.activeProduct())),
  http.post(url("/quotes"), async ({ request }) => {
    await delay(LATENCY_MS);
    return send(be.createQuote(bearer(request), await json<QuoteRequest>(request)));
  }),
  http.get(url("/quotes/:id"), ({ request, params }) => send(be.getQuote(bearer(request), String(params.id)))),

  /* C4 · Adesão e pagamento */
  http.get(url("/terms/current"), () => send(be.currentTerms())),
  http.post(url("/quotes/:id/accept"), async ({ request, params }) => {
    await delay(LATENCY_MS);
    return send(be.acceptQuote(bearer(request), String(params.id), await json<AcceptQuoteRequest>(request)));
  }),
  http.post(url("/policies/:id/premium-payment"), async ({ request, params }) => {
    await delay(800);
    return send(be.payPremium(bearer(request), String(params.id), await json<PremiumPaymentRequest>(request)));
  }),

  /* C5–C7 · Apólice, chuva, avisos */
  http.get(url("/policies"), ({ request }) => send(be.listPolicies(bearer(request)))),
  http.get(url("/policies/:id"), ({ request, params }) => send(be.getPolicy(bearer(request), String(params.id)))),
  http.get(url("/policies/:id/index"), ({ request, params }) => send(be.policyIndex(bearer(request), String(params.id)))),
  http.get(url("/policies/:id/claims"), ({ request, params }) => send(be.policyClaims(bearer(request), String(params.id)))),
  http.get(url("/notifications"), ({ request }) => send(be.listNotifications(bearer(request)))),
  http.post(url("/notifications/read"), async ({ request }) =>
    send(be.markNotificationsRead(bearer(request), await json<NotificationsReadRequest>(request))),
  ),

  /* C8 · Reclamação */
  http.post(url("/complaints"), async ({ request }) => {
    await delay(LATENCY_MS);
    return send(be.createComplaint(bearer(request), await json<ComplaintRequest>(request)));
  }),

  /* Canal USSD (texto CON/END) e SMS simulados */
  http.post(url("/ussd/session"), async ({ request }) => {
    await delay(150);
    return send(be.ussd(await json<UssdRequest>(request)));
  }),
  http.get(url("/sms/inbox"), ({ request }) => send(be.smsInbox(new URL(request.url).searchParams.get("phone") ?? ""))),

  /* Relógio da demonstração do cliente (só mock) */
  http.get(url("/demo/client-clock"), () => send(be.getClientClock())),
  // Mudar o relógio só com o modo demonstração ligado (como as rotas /demo/* do G9).
  http.post(url("/demo/client-clock"), async ({ request }) =>
    DEMO_MODE
      ? send(be.setClientClock(await json<ClientDemoClockRequest>(request)))
      : HttpResponse.json({ code: "DEMO_DESLIGADO", message: "Modo de demonstração desligado neste ambiente." }, { status: 404 }),
  ),
];
