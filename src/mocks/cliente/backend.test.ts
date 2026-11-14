import { beforeEach, describe, expect, it } from "vitest";
import type { ClientApiError, ClientClaim, ClientNotification, ClientPolicy, Farm, FarmerSession, OtpRequestResponse, PremiumPayment, Quote, RainIndex, SmsMessage } from "@/types";
import { formatKz } from "@/lib/format";
import { policyId } from "../constants";
import { createClientBackend, type ClientBackend } from "./backend";
import { DEMO_ACCOUNTS } from "@/lib/cliente-constants";
import { SEED_PHONE, SEED_POLICY_ID } from "./state";

/** Relógio real falso: os testes avançam o tempo à mão. */
let realMs = Date.parse("2026-11-13T10:00:00Z");
const tick = (ms: number) => (realMs += ms);
let be: ClientBackend;

beforeEach(() => {
  realMs = Date.parse("2026-11-13T10:00:00Z");
  be = createClientBackend({ now: () => realMs });
});

const err = (r: { body: unknown }) => r.body as ClientApiError;
const lastOtp = (phone: string) => {
  const sms = be.smsInbox(phone).body as SmsMessage[];
  const m = sms.find((x) => /codigo e (\d{6})/.test(x.text));
  return m!.text.match(/codigo e (\d{6})/)![1];
};

/** Regista e entra com o código lido da caixa de SMS. */
function login(phone = "923000111", name = "Tuyeni Amutenya"): string {
  if (phone !== SEED_PHONE) expect(be.register({ name, phone, documentId: "BI000777CU042" }).status).toBe(201);
  const req = be.requestOtp({ phone });
  expect(req.status).toBe(200);
  const { requestId } = req.body as OtpRequestResponse;
  const v = be.verifyOtp({ requestId, code: lastOtp(phone) });
  expect(v.status).toBe(200);
  return (v.body as FarmerSession).token;
}

const OMBADJA = { lat: -16.8, lon: 14.9, areaHa: 2, crop: "MASSANGO" as const };

function farmAndQuote(token: string, capital = 100_000) {
  const farm = be.createFarm(token, OMBADJA);
  expect(farm.status).toBe(201);
  const q = be.createQuote(token, { farmId: (farm.body as Farm).id, capital });
  expect(q.status).toBe(201);
  return { farm: farm.body as Farm, quote: q.body as Quote };
}

describe("simulação: aritmética do prémio e da tabela (RN-10, RN-57)", () => {
  it("100 000 Kz → 12 900 / patrocinador 7 740 / agricultor 5 160", () => {
    const { quote } = farmAndQuote(login());
    expect(quote.premium).toMatchObject({ total: 12_900, sponsor: 7_740, farmer: 5_160 });
    expect(quote.table.map((r) => [r.rainMm, r.payout])).toEqual([
      [310, 0],
      [280, 24_000],
      [250, 48_000],
      [220, 72_000],
      [185, 100_000],
    ]);
    expect(quote.table[0].label).toBe("310 mm ou mais");
    expect(quote.table[4].label).toBe("185 mm ou menos");
    expect(quote.history).toMatchObject({ paidYears: 8, totalYears: 44 });
    expect(quote.history.seasons.find((s) => s.season === "2018/19")?.rainMm).toBe(195.3);
  });

  it("50 000 Kz → 6 450 / 3 870 / 2 580, sempre inteiros", () => {
    const { quote } = farmAndQuote(login(), 50_000);
    expect(quote.premium).toMatchObject({ total: 6_450, sponsor: 3_870, farmer: 2_580 });
    for (const v of [quote.premium.total, quote.premium.farmer, ...quote.table.map((r) => r.payout)]) expect(Number.isInteger(v)).toBe(true);
  });

  it("validade 7 dias, nunca depois do fecho da subscrição (RN-13)", () => {
    const { quote } = farmAndQuote(login());
    expect(quote.validUntil).toBe("2018-10-22T09:30:00Z");
    // Perto do fecho (31/10): a validade corta no fim da janela de subscrição.
    be.setClientClock({ date: "2018-10-29T12:00:00Z" });
    const t = login("923000333", "Petrus Nakale");
    const f = be.createFarm(t, OMBADJA).body as Farm;
    const q3 = be.createQuote(t, { farmId: f.id, capital: 100_000 }).body as Quote;
    expect(q3.validUntil).toBe("2018-10-31T22:59:59Z");
  });

  it("capital fora dos limites → 422 RN-07", () => {
    const t = login();
    const f = be.createFarm(t, OMBADJA).body as Farm;
    const r = be.createQuote(t, { farmId: f.id, capital: 150_000 });
    expect(r.status).toBe(422);
    expect(err(r).rule).toBe("RN-07");
  });
});

describe("fluxo completo: registo → OTP → lavra → simulação → aceitação → pagamento", () => {
  it("emite a apólice ACTIVA e manda o SMS", () => {
    const phone = "923000111";
    const reg = be.register({ name: "Tuyeni Amutenya", phone, documentId: "BI000777CU042" });
    expect(reg.status).toBe(201);
    expect(JSON.stringify(reg.body)).not.toContain("BI000777CU042");

    const otp = be.requestOtp({ phone });
    expect(otp.status).toBe(200);
    // O código nunca vem na resposta.
    const code = lastOtp(phone);
    expect(JSON.stringify(otp.body)).not.toContain(code);
    expect(otp.body).toMatchObject({ resendInSec: 60, attemptsLeft: 3 });

    const v = be.verifyOtp({ requestId: (otp.body as OtpRequestResponse).requestId, code });
    expect(v.status).toBe(200);
    const token = (v.body as FarmerSession).token;
    expect(be.listPolicies(null).status).toBe(401);

    const { farm, quote } = farmAndQuote(token);
    expect(farm.municipio).toBe("Ombadja");

    const acc = be.acceptQuote(token, quote.id, { termsVersion: (be.currentTerms().body as { version: string }).version });
    expect(acc.status).toBe(201);
    const pending = acc.body as ClientPolicy;
    expect(pending.status).toBe("PENDENTE_PAGAMENTO");
    expect(pending.acceptance).toMatchObject({ termsVersion: "v0.2" });
    expect(pending.issuedAt).toBeNull();

    const pay = be.payPremium(token, pending.id, { method: "UNITEL_MONEY", walletPhone: phone });
    expect(pay.status).toBe(200);
    expect(pay.body).toMatchObject({ status: "CONFIRMADO", amount: 5_160 });
    expect((pay.body as PremiumPayment).reference).toMatch(/^P-\d+$/);

    const pol = be.getPolicy(token, pending.id).body as ClientPolicy;
    expect(pol.status).toBe("ACTIVA");
    expect(pol.premium).toMatchObject({ farmerPaid: true, sponsorPaid: false });
    expect(pol.issuedAt).not.toBeNull();

    const sms = be.smsInbox(phone).body as SmsMessage[];
    expect(sms[0].text).toContain(`Apolice ${pending.id} emitida`);
    expect(sms.every((m) => m.simulated)).toBe(true);
    const notes = be.listNotifications(token).body as ClientNotification[];
    expect(notes[0]).toMatchObject({ kind: "APOLICE_EMITIDA", policyId: pending.id, read: false });

    // Pagar outra vez → 409.
    expect(be.payPremium(token, pending.id, { method: "UNITEL_MONEY", walletPhone: phone }).status).toBe(409);
  });

  it("carteira terminada em 000 → FALHADO, apólice continua por pagar e pode tentar de novo", () => {
    const t = login();
    const { quote } = farmAndQuote(t);
    const p = be.acceptQuote(t, quote.id, { termsVersion: "v0.2" }).body as ClientPolicy;
    const r = be.payPremium(t, p.id, { method: "UNITEL_MONEY", walletPhone: "923456000" });
    expect(r.status).toBe(200);
    expect(r.body).toMatchObject({ status: "FALHADO", reference: null });
    expect((be.getPolicy(t, p.id).body as ClientPolicy).status).toBe("PENDENTE_PAGAMENTO");
    expect(be.payPremium(t, p.id, { method: "UNITEL_MONEY", walletPhone: "923456789" }).body).toMatchObject({ status: "CONFIRMADO" });
  });
});

describe("regras e estados alternativos", () => {
  it("registo: nome, telefone (9 algarismos a começar por 9) e documento (RN-01)", () => {
    expect(be.register({ name: "Ana", phone: "923000111", documentId: "X" }).status).toBe(422);
    expect(be.register({ name: "Ana Kalunga", phone: "823000111", documentId: "X" }).status).toBe(422);
    expect(be.register({ name: "Ana Kalunga", phone: "92300011", documentId: "X" }).status).toBe(422);
    expect(be.register({ name: "Ana Kalunga", phone: "923000111", documentId: " " }).status).toBe(422);
    expect(err(be.register({ name: "Ana Kalunga", phone: SEED_PHONE, documentId: "X" })).code).toBe("TELEFONE_JA_REGISTADO");
  });

  it("lavra fora da região → 422 FORA_DA_REGIAO (RN-02); área e cultura", () => {
    const t = login();
    const out = be.createFarm(t, { lat: -8.84, lon: 13.23, areaHa: 1, crop: "MASSANGO" }); // Luanda
    expect(out.status).toBe(422);
    expect(err(out)).toMatchObject({ code: "FORA_DA_REGIAO", rule: "RN-02" });
    expect(err(be.createFarm(t, { ...OMBADJA, areaHa: 0.2 })).rule).toBe("RN-06");
    expect(err(be.createFarm(t, { ...OMBADJA, areaHa: 10.5 })).rule).toBe("RN-06");
    expect(err(be.createFarm(t, { ...OMBADJA, crop: "MILHO" as "MASSANGO" })).rule).toBe("RN-03");
    expect((be.createFarm(t, { lat: -17.07, lon: 15.73, areaHa: 1, crop: "MASSANGO" }).body as Farm).municipio).toBe("Cuanhama");
  });

  it("janela de subscrição fechada → 409 JANELA_FECHADA (RN-04)", () => {
    const t = login();
    const f = be.createFarm(t, OMBADJA).body as Farm;
    be.setClientClock({ phase: "EPOCA" });
    const r = be.createQuote(t, { farmId: f.id, capital: 100_000 });
    expect(r.status).toBe(409);
    expect(err(r)).toMatchObject({ code: "JANELA_FECHADA", rule: "RN-04" });
  });

  it("apólice duplicada para a mesma lavra e campanha → 409 com o n.º existente (RN-05)", () => {
    const t = login();
    const { farm, quote } = farmAndQuote(t);
    const first = be.acceptQuote(t, quote.id, { termsVersion: "v0.2" }).body as ClientPolicy;
    const q2 = be.createQuote(t, { farmId: farm.id, capital: 50_000 }).body as Quote;
    const dup = be.acceptQuote(t, q2.id, { termsVersion: "v0.2" });
    expect(dup.status).toBe(409);
    expect(err(dup)).toMatchObject({ code: "APOLICE_DUPLICADA", rule: "RN-05", policyId: first.id });
  });

  it("a Dona Ndapandula já tem a apólice 123: aderir de novo é duplicado", () => {
    const t = login(SEED_PHONE);
    const farms = be.listFarms(t).body as Farm[];
    expect(farms).toHaveLength(1);
    const q = be.createQuote(t, { farmId: farms[0].id, capital: 100_000 }).body as Quote;
    expect(err(be.acceptQuote(t, q.id, { termsVersion: "v0.2" })).policyId).toBe(SEED_POLICY_ID);
  });

  it("simulação expirada → 410 SIMULACAO_EXPIRADA (RN-13)", () => {
    const t = login();
    const { quote } = farmAndQuote(t);
    be.setClientClock({ date: "2018-10-25T10:00:00Z" }); // janela aberta, simulação com 10 dias
    const r = be.acceptQuote(t, quote.id, { termsVersion: "v0.2" });
    expect(r.status).toBe(410);
    expect(err(r)).toMatchObject({ code: "SIMULACAO_EXPIRADA", rule: "RN-13" });
  });

  it("OTP: 3 códigos errados bloqueiam o telefone (RN-01); reenvio só após 60 s; expira em 5 min", () => {
    const phone = "923000444";
    be.register({ name: "Kauna Shilongo", phone, documentId: "BI1" });
    const { requestId } = be.requestOtp({ phone }).body as OtpRequestResponse;
    expect(err(be.requestOtp({ phone }))).toMatchObject({ code: "REENVIO_CEDO" });
    const wrong = lastOtp(phone) === "000000" ? "111111" : "000000";
    const a1 = be.verifyOtp({ requestId, code: wrong });
    expect(a1.status).toBe(422);
    expect(err(a1)).toMatchObject({ code: "CODIGO_ERRADO", attemptsLeft: 2, message: "Código errado. Tem mais 2 tentativas." });
    expect(err(be.verifyOtp({ requestId, code: wrong })).attemptsLeft).toBe(1);
    const a3 = be.verifyOtp({ requestId, code: wrong });
    expect(a3.status).toBe(429);
    expect(err(a3)).toMatchObject({ code: "OTP_BLOQUEADO", rule: "RN-01" });
    // Mesmo com o código certo, fica bloqueado; pedir outro também.
    expect(be.verifyOtp({ requestId, code: lastOtp(phone) }).status).toBe(429);
    tick(61_000);
    expect(err(be.requestOtp({ phone })).code).toBe("OTP_BLOQUEADO");
    tick(15 * 60_000);
    const again = be.requestOtp({ phone }).body as OtpRequestResponse;
    tick(5 * 60_000 + 1000);
    expect(err(be.verifyOtp({ requestId: again.requestId, code: lastOtp(phone) })).code).toBe("CODIGO_EXPIRADO");
  });

  it("o SMS do código fica no topo da caixa, também para a Dona Ndapandula", () => {
    be.requestOtp({ phone: SEED_PHONE });
    expect((be.smsInbox(SEED_PHONE).body as SmsMessage[])[0].text).toMatch(/codigo e \d{6}/);
  });

  it("código OTP de 6 algarismos e só na caixa de SMS", () => {
    const phone = "923000555";
    be.register({ name: "Lukas Mbumba", phone, documentId: "BI2" });
    const r = be.requestOtp({ phone });
    expect(lastOtp(phone)).toMatch(/^\d{6}$/);
    expect(JSON.stringify(r.body)).not.toMatch(/\b\d{6}\b/);
  });

  it("reclamação EM_ANALISE com resposta até +10 dias (RN-84)", () => {
    const t = login(SEED_PHONE);
    const r = be.createComplaint(t, { policyId: SEED_POLICY_ID, reason: "PERDI_COLHEITA", text: "Não choveu em Fevereiro na minha lavra." });
    expect(r.status).toBe(201);
    const c = r.body as { status: string; createdAt: string; answerBy: string };
    expect(c.status).toBe("EM_ANALISE");
    expect(Date.parse(c.answerBy) - Date.parse(c.createdAt)).toBe(10 * 86_400_000);
    expect(be.createComplaint(t, { policyId: SEED_POLICY_ID, text: "curto" }).status).toBe(422);
  });

  it("não vê apólices de outro agricultor", () => {
    const t = login();
    expect(be.getPolicy(t, SEED_POLICY_ID).status).toBe(404);
  });
});

describe("fases do relógio do cliente: chuva, sinistro e avisos", () => {
  it("ADESAO: antes da época, sem sinistro", () => {
    const t = login(SEED_PHONE);
    expect(be.getClientClock().body).toMatchObject({ phase: "ADESAO" });
    const idx = be.policyIndex(t, SEED_POLICY_ID).body as RainIndex;
    expect(idx).toMatchObject({ phase: "ANTES_DA_EPOCA", accumulatedMm: 0, simulated: true });
    expect(be.policyClaims(t, SEED_POLICY_ID).body).toEqual([]);
  });

  it("EPOCA: 142 mm vs normal 168 a 10/02; aviso sem 'vai receber'", () => {
    const t = login(SEED_PHONE);
    be.setClientClock({ phase: "EPOCA" });
    const idx = be.policyIndex(t, SEED_POLICY_ID).body as RainIndex;
    expect(idx).toMatchObject({ phase: "DURANTE", accumulatedMm: 142, normalToDateMm: 168, triggerMm: 310, exitMm: 185 });
    expect(idx.dekads).toHaveLength(12);
    expect(be.policyClaims(t, SEED_POLICY_ID).body).toEqual([]);
    const notes = be.listNotifications(t).body as ClientNotification[];
    expect(notes.map((n) => n.text)).toContain("Até hoje choveu 142 mm. O limite é 310 mm.");
    expect(notes.map((n) => n.text)).toContain("As chuvas da sua zona estão a ser medidas. A protecção está activa.");
    expect(notes.some((n) => /vai receber/i.test(n.text))).toBe(false);
  });

  it("RESULTADO: 195,3 mm → sinistro APROVADO de 91 760 Kz pago com P-77812, avisos e SMS", () => {
    const t = login(SEED_PHONE);
    be.setClientClock({ phase: "RESULTADO" });
    const idx = be.policyIndex(t, SEED_POLICY_ID).body as RainIndex;
    expect(idx).toMatchObject({ phase: "AVALIADA", accumulatedMm: 195.3 });
    const [claim] = be.policyClaims(t, SEED_POLICY_ID).body as ClientClaim[];
    expect(claim).toMatchObject({ id: "SN-2019-000123", status: "APROVADO", rainMm: 195.3, amount: 91_760, rule: "RN-53" });
    expect(claim.payment).toMatchObject({ id: "PG-2019-000123", status: "CONFIRMADO", reference: "P-77812" });
    const texts = (be.listNotifications(t).body as ClientNotification[]).map((n) => n.text);
    expect(texts).toContain(`Choveu 195 mm, abaixo do limite. Vai receber ${formatKz(91_760)}.`);
    expect(texts).toContain(`Recebeu ${formatKz(91_760)}. Referência P-77812.`);
    const sms = (be.smsInbox(SEED_PHONE).body as SmsMessage[]).map((m) => m.text);
    expect(sms).toContain("NOSSA RURAL: Recebeu 91 760 Kz. Referencia P-77812.");
    const pol = be.getPolicy(t, SEED_POLICY_ID).body as ClientPolicy;
    expect(pol.timeline.map((s) => s.state)).toEqual(["FEITO", "FEITO", "FEITO", "FEITO"]);
  });

  it("apólice nova de 50 000 Kz também recebe no resultado (45 880 Kz)", () => {
    const t = login();
    const { quote } = farmAndQuote(t, 50_000);
    const p = be.acceptQuote(t, quote.id, { termsVersion: "v0.2" }).body as ClientPolicy;
    be.payPremium(t, p.id, { method: "UNITEL_MONEY", walletPhone: "923000111" });
    expect(p.id).not.toBe(policyId(123));
    be.setClientClock({ phase: "RESULTADO" });
    const [claim] = be.policyClaims(t, p.id).body as ClientClaim[];
    expect(claim.amount).toBe(45_880);
  });

  it("marcar avisos como lidos e repor o estado", () => {
    const t = login(SEED_PHONE);
    be.setClientClock({ phase: "EPOCA" });
    const r = be.markNotificationsRead(t, {});
    expect(r.body).toMatchObject({ unread: 0 });
    expect((be.listNotifications(t).body as ClientNotification[]).every((n) => n.read)).toBe(true);
    be.reset();
    expect(be.getClientClock().body).toMatchObject({ phase: "ADESAO" });
    expect(be.listPolicies(t).status).toBe(401);
  });

  it("sessão expira após 30 min sem actividade", () => {
    const t = login();
    tick(29 * 60_000);
    expect(be.listPolicies(t).status).toBe(200);
    tick(31 * 60_000);
    expect(be.listPolicies(t).status).toBe(401);
  });
});

describe("contas extra da demonstração (decisão 97)", () => {
  /** Entra com uma conta que já existe no seed (sem registar). */
  function enter(phone: string): string {
    const { requestId } = be.requestOtp({ phone }).body as OtpRequestResponse;
    const v = be.verifyOtp({ requestId, code: lastOtp(phone) });
    expect(v.status).toBe(200);
    return (v.body as FarmerSession).token;
  }

  it("todas entram, com lavras dentro da região coberta", () => {
    for (const a of DEMO_ACCOUNTS) {
      const farms = be.listFarms(enter(a.phone)).body as Farm[];
      for (const f of farms) expect(["Ombadja", "Cuanhama"]).toContain(f.municipio);
    }
  });

  it("Tchiwana: lavra sem apólice, pode simular e aderir", () => {
    const t = enter("923456124");
    expect(be.listPolicies(t).body).toEqual([]);
    const [farm] = be.listFarms(t).body as Farm[];
    expect(be.createQuote(t, { farmId: farm.id, capital: 100_000 }).status).toBe(201);
  });

  it("Kalunga: conta sem lavra", () => {
    expect(be.listFarms(enter("923456125")).body).toEqual([]);
  });

  it("Ndeshi: apólice por pagar que se paga com outra carteira", () => {
    const t = enter("923456126");
    const [p] = be.listPolicies(t).body as ClientPolicy[];
    expect(p).toMatchObject({ status: "PENDENTE_PAGAMENTO", capital: 50_000 });
    expect(p.premium).toMatchObject({ total: 6_450, sponsor: 3_870, farmer: 2_580 });
    const pay = be.payPremium(t, p.id, { method: "UNITEL_MONEY", walletPhone: "923456126" });
    expect((pay.body as PremiumPayment).status).toBe("CONFIRMADO");
  });

  it("Shipanga: duas apólices pagas com resultado e uma lavra livre", () => {
    const t = enter("923456127");
    const policies = be.listPolicies(t).body as ClientPolicy[];
    expect(policies.map((p) => p.status)).toEqual(["ACTIVA", "ACTIVA"]);
    expect(be.listFarms(t).body as Farm[]).toHaveLength(3);
    const kinds = (be.listNotifications(t).body as ClientNotification[]).map((n) => n.kind);
    expect(kinds.filter((k) => k === "APOLICE_EMITIDA")).toHaveLength(2);
    be.setClientClock({ phase: "RESULTADO" });
    for (const p of policies) {
      const [claim] = be.policyClaims(t, p.id).body as ClientClaim[];
      expect(claim).toMatchObject({ status: "APROVADO", rainMm: 195.3 });
      expect(claim.amount).toBeGreaterThan(0);
    }
  });

  it("a Ndapandula não muda: continua a apólice NS-PAR-2018-000123", () => {
    const [p] = be.listPolicies(enter(SEED_PHONE)).body as ClientPolicy[];
    expect(p.id).toBe(SEED_POLICY_ID);
  });
});
