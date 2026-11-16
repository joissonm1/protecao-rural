/**
 * Verificação rápida (sem jest) do transporte de mock: percorre o processo do cliente de ponta a ponta.
 * Correr: `npm run smoke` (= npx tsx scripts/smoke-mock.ts).
 */
import type {
  ActiveProduct,
  ClientClaim,
  ClientNotification,
  ClientPolicy,
  CoverageRegion,
  Farm,
  FarmerSession,
  OtpRequestResponse,
  PremiumPayment,
  Quote,
  SmsMessage,
  Terms,
} from "@shared/types";
import { mockTransport, type TransportRequest } from "../src/api/mock-transport";

let token: string | null = null;
let failures = 0;

async function call<T>(method: TransportRequest["method"], path: string, body?: unknown, expect = 200): Promise<T> {
  const r = await mockTransport({ method, path, body, token });
  const ok = Array.isArray(expect) ? expect.includes(r.status) : r.status === expect;
  console.log(`${ok ? "ok  " : "FAIL"} ${method} ${path} → ${r.status}${ok ? "" : ` (esperado ${expect}) ${JSON.stringify(r.body)}`}`);
  if (!ok) failures++;
  return r.body as T;
}

function check(label: string, cond: boolean) {
  console.log(`${cond ? "ok  " : "FAIL"} ${label}`);
  if (!cond) failures++;
}

const centroid = (poly: [number, number][]) => [
  poly.reduce((s, p) => s + p[0], 0) / poly.length,
  poly.reduce((s, p) => s + p[1], 0) / poly.length,
];

async function main() {
  const phone = "933000111";
  await call("POST", "/demo/client-clock", { phase: "ADESAO" });

  // C1
  await call("POST", "/auth/register", { name: "Teste Smoke", phone, documentId: "000000000CU999" }, 201);
  await call("POST", "/auth/register", { name: "Teste Smoke", phone, documentId: "x" }, 409);
  const otp = await call<OtpRequestResponse>("POST", "/auth/otp/request", { phone });
  check("OTP não vem na resposta", !JSON.stringify(otp).match(/"code"/));
  await call("POST", "/auth/otp/request", { phone }, 429);
  const wrong = await call<{ code: string; attemptsLeft: number }>("POST", "/auth/otp/verify", { requestId: otp.requestId, code: "000000" }, 422);
  check("CODIGO_ERRADO com attemptsLeft", wrong.code === "CODIGO_ERRADO" && wrong.attemptsLeft === 2);
  const inbox = await call<SmsMessage[]>("GET", `/sms/inbox?phone=${phone}`);
  const code = inbox.map((m) => /(\d{6})/.exec(m.text)?.[1]).find(Boolean);
  check("código na caixa de SMS", Boolean(code));
  const session = await call<FarmerSession>("POST", "/auth/otp/verify", { requestId: otp.requestId, code });
  token = session.token;

  // C2
  const regions = await call<CoverageRegion[]>("GET", "/farms/regions");
  const [lat, lon] = centroid(regions[0].polygon);
  await call("POST", "/farms", { lat: -8.83, lon: 13.23, areaHa: 1.5, crop: "MASSANGO" }, 422);
  await call("POST", "/farms", { lat, lon, areaHa: 0.1, crop: "MASSANGO" }, 422);
  const farm = await call<Farm>("POST", "/farms", { lat, lon, areaHa: 1.5, crop: "MASSANGO" }, 201);
  check(`município ${farm.municipio}`, Boolean(farm.municipio));

  // C3
  const product = await call<ActiveProduct>("GET", "/products/active");
  const capital = product.capitalOptions.at(-1)!;
  const quote = await call<Quote>("POST", "/quotes", { farmId: farm.id, capital }, 201);
  check("prémio = agricultor + patrocinador", quote.premium.total === quote.premium.farmer + quote.premium.sponsor);

  // C4
  const terms = await call<Terms>("GET", "/terms/current");
  const policy = await call<ClientPolicy>("POST", `/quotes/${quote.id}/accept`, { termsVersion: terms.version }, 201);
  check("apólice PENDENTE_PAGAMENTO", policy.status === "PENDENTE_PAGAMENTO");
  const dup = await call<{ policyId: string }>("POST", `/quotes/${quote.id}/accept`, { termsVersion: terms.version }, 409);
  check("APOLICE_DUPLICADA traz policyId", dup.policyId === policy.id);
  const failed = await call<PremiumPayment>("POST", `/policies/${policy.id}/premium-payment`, { method: "UNITEL_MONEY", walletPhone: "923456000" });
  check("carteira 000 → FALHADO", failed.status === "FALHADO");
  const paid = await call<PremiumPayment>("POST", `/policies/${policy.id}/premium-payment`, { method: "UNITEL_MONEY", walletPhone: phone });
  check("pagamento CONFIRMADO", paid.status === "CONFIRMADO");
  await call("POST", `/policies/${policy.id}/premium-payment`, { method: "UNITEL_MONEY", walletPhone: phone }, 409);

  // C5–C7
  const policies = await call<ClientPolicy[]>("GET", "/policies");
  check("apólice ACTIVA", policies[0]?.status === "ACTIVA");
  await call("POST", "/demo/client-clock", { phase: "EPOCA" });
  const rain = await call<{ phase: string }>("GET", `/policies/${policy.id}/index`);
  check(`fase da chuva DURANTE (${rain.phase})`, rain.phase === "DURANTE");
  await call("POST", "/demo/client-clock", { phase: "RESULTADO" });
  const claims = await call<ClientClaim[]>("GET", `/policies/${policy.id}/claims`);
  check(`sinistro no resultado (${claims[0]?.status} ${claims[0]?.amount ?? ""})`, claims.length === 1);
  const notes = await call<ClientNotification[]>("GET", "/notifications");
  check(`${notes.length} avisos`, notes.length > 0);
  await call("POST", "/notifications/read", {});

  // C8
  await call("POST", "/complaints", { policyId: policy.id, text: "curto" }, 422);
  await call("POST", "/complaints", { policyId: policy.id, reason: "PERDI_COLHEITA", text: "Não choveu em Fevereiro na minha lavra." }, 201);

  // USSD e sessão
  const ussd = await call<string>("POST", "/ussd/session", { sessionId: "smoke", phoneNumber: "+244923456123", serviceCode: "*123#", text: "" });
  check("USSD começa por CON", ussd.startsWith("CON "));
  token = "token-falso";
  await call("GET", "/policies", undefined, 401);

  await call("POST", "/demo/client-clock", { phase: "ADESAO" });
  console.log(failures ? `\n${failures} falha(s)` : "\nTudo bem.");
  process.exit(failures ? 1 : 0);
}

void main();
