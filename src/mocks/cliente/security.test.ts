import { beforeEach, describe, expect, it } from "vitest";
import type { ClientNotification, ClientPolicy, Farm, FarmerSession, OtpRequestResponse, Quote, SmsMessage } from "@/types";
import { createClientBackend, type ClientBackend } from "./backend";
import { SEED_FARM_ID, SEED_PHONE, SEED_POLICY_ID } from "./state";
import { toAscii } from "./util";

/** Revisão de QA e segurança (docs/arquivo/victor/qa-seguranca.md): autenticação, IDOR, relógios e toAscii. */

let realMs = Date.parse("2026-11-14T10:00:00Z");
const tick = (ms: number) => (realMs += ms);
let be: ClientBackend;

beforeEach(() => {
  realMs = Date.parse("2026-11-14T10:00:00Z");
  be = createClientBackend({ now: () => realMs });
});

const lastOtp = (phone: string) => {
  const sms = be.smsInbox(phone).body as SmsMessage[];
  return sms.find((x) => /codigo e (\d{6})/.test(x.text))!.text.match(/codigo e (\d{6})/)![1];
};

function login(phone: string, name = "Tuyeni Amutenya"): string {
  if (phone !== SEED_PHONE) be.register({ name, phone, documentId: "BI000777CU042" });
  const { requestId } = be.requestOtp({ phone }).body as OtpRequestResponse;
  return (be.verifyOtp({ requestId, code: lastOtp(phone) }).body as FarmerSession).token;
}

const OMBADJA = { lat: -16.8, lon: 14.9, areaHa: 2, crop: "MASSANGO" as const };

describe("autenticação: todas as rotas do agricultor exigem um token válido", () => {
  const protectedCalls = (token: string | null) => [
    be.listFarms(token),
    be.createFarm(token, OMBADJA),
    be.createQuote(token, { farmId: SEED_FARM_ID, capital: 100_000 }),
    be.getQuote(token, "SM-2018-000001"),
    be.acceptQuote(token, "SM-2018-000001", { termsVersion: "v0.2" }),
    be.payPremium(token, SEED_POLICY_ID, { method: "UNITEL_MONEY", walletPhone: SEED_PHONE }),
    be.listPolicies(token),
    be.getPolicy(token, SEED_POLICY_ID),
    be.policyIndex(token, SEED_POLICY_ID),
    be.policyClaims(token, SEED_POLICY_ID),
    be.listNotifications(token),
    be.markNotificationsRead(token, {}),
    be.createComplaint(token, { policyId: SEED_POLICY_ID, text: "Não choveu na minha lavra." }),
  ];

  it("sem token, token inventado ou token depois de sair → 401 em todas", () => {
    for (const r of protectedCalls(null)) expect(r.status).toBe(401);
    for (const r of protectedCalls("cli_inventado")) expect(r.status).toBe(401);
    const t = login(SEED_PHONE);
    be.logout(t);
    for (const r of protectedCalls(t)) expect(r.status).toBe(401);
  });

  it("o perfil C não usa tokens do portal (mock-u1 do Gestor) nem o cookie pr_role", () => {
    for (const r of protectedCalls("mock-u1")) expect(r.status).toBe(401);
  });

  it("rotas públicas respondem sem token (registo, OTP, regiões, produto, condições, USSD, SMS, relógio)", () => {
    expect(be.regions().status).toBe(200);
    expect(be.activeProduct().status).toBe(200);
    expect(be.currentTerms().status).toBe(200);
    expect(be.getClientClock().status).toBe(200);
    expect(be.ussd({ sessionId: "s", phoneNumber: "+244923456123", serviceCode: "*123#", text: "" }).status).toBe(200);
  });
});

describe("IDOR: um agricultor nunca lê nem altera dados de outro", () => {
  it("lavra, simulação, apólice, chuva, sinistros, pagamento e reclamação da Dona Ndapandula → 404 para outro agricultor", () => {
    const owner = login("923000111");
    const farm = be.createFarm(owner, OMBADJA).body as Farm;
    const quote = be.createQuote(owner, { farmId: farm.id, capital: 100_000 }).body as Quote;
    const pending = be.acceptQuote(owner, quote.id, { termsVersion: "v0.2" }).body as ClientPolicy;

    const intruder = login("923000222", "Petrus Nakale");
    // Lavra alheia não aparece e não serve para simular.
    expect(be.listFarms(intruder).body).toEqual([]);
    expect(be.createQuote(intruder, { farmId: farm.id, capital: 100_000 }).status).toBe(404);
    expect(be.createQuote(intruder, { farmId: SEED_FARM_ID, capital: 100_000 }).status).toBe(404);
    // Simulação alheia.
    expect(be.getQuote(intruder, quote.id).status).toBe(404);
    expect(be.acceptQuote(intruder, quote.id, { termsVersion: "v0.2" }).status).toBe(404);
    // Apólices alheias (nova por pagar e a do seed).
    for (const id of [pending.id, SEED_POLICY_ID]) {
      expect(be.getPolicy(intruder, id).status).toBe(404);
      expect(be.policyIndex(intruder, id).status).toBe(404);
      expect(be.policyClaims(intruder, id).status).toBe(404);
      expect(be.payPremium(intruder, id, { method: "UNITEL_MONEY", walletPhone: "923000222" }).status).toBe(404);
      expect(be.createComplaint(intruder, { policyId: id, text: "Quero ver a apólice de outra pessoa." }).status).toBe(404);
    }
    expect(be.listPolicies(intruder).body).toEqual([]);
    // A apólice continua por pagar (o intruso não a activou).
    expect((be.getPolicy(owner, pending.id).body as ClientPolicy).status).toBe("PENDENTE_PAGAMENTO");
  });

  it("avisos: só os próprios; marcar como lidos ids alheios não tem efeito", () => {
    const seed = login(SEED_PHONE);
    const mine = be.listNotifications(seed).body as ClientNotification[];
    expect(mine.length).toBeGreaterThan(0);
    const other = login("923000333", "Kauna Shilongo");
    expect(be.listNotifications(other).body).toEqual([]);
    expect(be.markNotificationsRead(other, { ids: mine.map((n) => n.id) }).body).toMatchObject({ updated: 0 });
    expect((be.listNotifications(seed).body as ClientNotification[]).some((n) => !n.read)).toBe(true);
  });

  it("o documento nunca sai em claro", () => {
    be.register({ name: "Lukas Mbumba", phone: "923000444", documentId: "BI004512CU000" });
    const { requestId } = be.requestOtp({ phone: "923000444" }).body as OtpRequestResponse;
    const s = be.verifyOtp({ requestId, code: lastOtp("923000444") }).body as FarmerSession;
    expect(JSON.stringify(s)).not.toContain("BI004512");
    expect(s.farmer.documentMasked).toBe("••••••••CU000");
  });
});

describe("relógios: segurança no relógio real, negócio no relógio da demonstração", () => {
  it("expiresAt do OTP = agora real + 5 min, em qualquer fase do relógio da demo", () => {
    const phones = { ADESAO: "923001001", EPOCA: "923001002", RESULTADO: "923001003" } as const;
    for (const phase of ["ADESAO", "EPOCA", "RESULTADO"] as const) {
      be.setClientClock({ phase });
      const phone = phones[phase];
      be.register({ name: "Teste Relogio", phone, documentId: "BI9" });
      const r = be.requestOtp({ phone }).body as OtpRequestResponse;
      expect(Date.parse(r.expiresAt) - realMs).toBe(5 * 60_000);
      // Mudar a fase não expira nem prolonga o código.
      be.setClientClock({ phase: "RESULTADO" });
      tick(4 * 60_000);
      expect(be.verifyOtp({ requestId: r.requestId, code: lastOtp(phone) }).status).toBe(200);
    }
  });

  it("expiresAt da sessão = agora real + 30 min; validUntil da simulação no relógio da demo (2018)", () => {
    const phone = "923000888";
    be.register({ name: "Teste Sessao", phone, documentId: "BI8" });
    const { requestId } = be.requestOtp({ phone }).body as OtpRequestResponse;
    const s = be.verifyOtp({ requestId, code: lastOtp(phone) }).body as FarmerSession;
    expect(Date.parse(s.expiresAt) - realMs).toBe(30 * 60_000);
    const farm = be.createFarm(s.token, OMBADJA).body as Farm;
    const q = be.createQuote(s.token, { farmId: farm.id, capital: 50_000 }).body as Quote;
    expect(q.validUntil.startsWith("2018-10-22")).toBe(true);
  });
});

describe("toAscii (USSD e SMS) sem String.prototype.normalize (Hermes sem ICU)", () => {
  /** Referência com NFD (só existe no Node com ICU); a implementação tem de dar exactamente o mesmo. */
  const reference = (s: string) =>
    s
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[  ]/g, " ")
      .replace(/[–—]/g, "-")
      .replace(/[«»“”]/g, '"')
      .replace(/[^\x20-\x7e\n]/g, "");

  it("igual à versão NFD em todos os caracteres de U+0000 a U+024F e em textos reais", () => {
    for (let cp = 0; cp <= 0x24f; cp++) {
      const ch = String.fromCharCode(cp);
      expect([cp, toAscii(ch)]).toEqual([cp, reference(ch)]);
    }
    const samples = [
      "Protecção activa até 31/03 — apólice nº 123 «Ndapandula»",
      "Choveu 195 mm, abaixo do limite. Vai receber 91 760 Kz.",
      "ÁÉÍÓÚ ÂÊÔ ÃÕ À Ç áéíóú âêô ãõ à ç ü ñ",
      "Época · Reclamação · Excepções",
    ];
    for (const s of samples) expect(toAscii(s)).toBe(reference(s));
  });

  it("não chama String.prototype.normalize", () => {
    const original = String.prototype.normalize;
    String.prototype.normalize = () => {
      throw new Error("normalize indisponível");
    };
    try {
      expect(toAscii("Apólice emitida. Protecção activa.")).toBe("Apolice emitida. Proteccao activa.");
    } finally {
      String.prototype.normalize = original;
    }
  });
});
