import { beforeEach, describe, expect, it } from "vitest";
import type { ClientPolicy, ClientDemoPhase, SmsMessage, UssdRequest } from "@/types";
import { createClientBackend, type ClientBackend } from "./backend";
import { SEED_PHONE, SEED_POLICY_ID } from "./state";
import { USSD_MAX_CHARS, USSD_TEXT } from "./ussd";

let realMs = 0;
let be: ClientBackend;
let seq = 0;
const screens: string[] = [];

beforeEach(() => {
  realMs = Date.parse("2026-11-13T10:00:00Z");
  be = createClientBackend({ now: () => realMs });
});

/** Uma sessão nova por pedido completo (o texto acumula as escolhas). */
function dial(text: string, phone = SEED_PHONE, sessionId = `s-${++seq}`): string {
  const req: UssdRequest = { sessionId, phoneNumber: `+244${phone}`, serviceCode: "*123#", text };
  const r = be.ussd(req);
  expect(r.status).toBe(200);
  expect(r.contentType).toBe("text/plain");
  const out = r.body;
  screens.push(out);
  return out;
}

function expectValidScreen(s: string) {
  expect(s).toMatch(/^(CON|END) /);
  expect(s.length).toBeLessThanOrEqual(USSD_MAX_CHARS);
  expect(s).toMatch(/^[\x20-\x7e\n]*$/); // sem acentos nem caracteres fora do ASCII
}

describe("motor USSD", () => {
  it("menu inicial e 0 para sair em qualquer nível", () => {
    expect(dial("")).toBe(USSD_TEXT.menu);
    expect(dial("0")).toBe("END Obrigado. NOSSA Seguros.");
    expect(dial("1*0")).toMatch(/^END /);
    expect(dial("2*0")).toMatch(/^END /);
  });

  it("1 Simular: valores da simulação real", () => {
    expect(dial("1")).toBe("CON Capital a segurar:\n1. 50 000 Kz\n2. 100 000 Kz");
    expect(dial("1*1")).toBe("END Premio 6 450 Kz. Paga 2 580 Kz (patrocinador paga o resto). Recebe se chover menos de 310 mm (Dez-Mar).");
    expect(dial("1*2")).toBe("END Premio 12 900 Kz. Paga 5 160 Kz (patrocinador paga o resto). Recebe se chover menos de 310 mm (Dez-Mar).");
    expect(dial("1*9")).toBe(USSD_TEXT.invalid);
  });

  it("3 Minha apólice segue a fase do relógio", () => {
    expect(dial("3")).toContain(`Apolice ${SEED_POLICY_ID} ACTIVA`);
    be.setClientClock({ phase: "EPOCA" });
    expect(dial("3")).toBe(`END Apolice ${SEED_POLICY_ID} ACTIVA. Chuva desde 1/12: 142 mm (normal 168). Limite 310 mm.`);
    be.setClientClock({ phase: "RESULTADO" });
    expect(dial("3")).toContain("195 mm");
  });

  it("4 Pagamentos: indemnização só no resultado", () => {
    expect(dial("4")).toMatch(/^END Premio 5 160 Kz pago/);
    be.setClientClock({ phase: "RESULTADO" });
    expect(dial("4")).toBe("END Indemnizacao 91 760 Kz CONFIRMADA. Ref. P-77812.");
  });

  it("2 Aderir: sem conta, sem lavra, duplicado e janela fechada", () => {
    expect(dial("2", "923999111")).toBe(USSD_TEXT.noAccount);
    be.register({ name: "Ndeshi Haufiku", phone: "923999111", documentId: "BI9" });
    expect(dial("2", "923999111")).toBe(USSD_TEXT.noFarm);
    expect(dial("2")).toContain(`Ja tem a apolice ${SEED_POLICY_ID}`);
    be.setClientClock({ phase: "EPOCA" });
    be.register({ name: "Sakeus Kandjimi", phone: "923999222", documentId: "BI8" });
    expect(dial("3", "923999222")).toBe(USSD_TEXT.noPolicy);
  });

  it("2 Aderir com lavra registada: cria, paga e manda SMS; carteira 000 falha", () => {
    const login = (phone: string) => {
      be.register({ name: "Mwatile Tobias", phone, documentId: "BI7" });
      const { requestId } = be.requestOtp({ phone }).body as { requestId: string };
      const code = (be.smsInbox(phone).body as SmsMessage[])[0].text.match(/(\d{6})/)![1];
      return (be.verifyOtp({ requestId, code }).body as { token: string }).token;
    };
    const t = login("923777111");
    be.createFarm(t, { lat: -16.8, lon: 14.9, areaHa: 1, crop: "MASSANGO" });
    dial("1*1", "923777111"); // simula 50 000 Kz: Aderir usa esse capital
    expect(dial("2", "923777111")).toBe("CON Lavra: Ombadja. Capital 50 000 Kz. Pagar 2 580 Kz?\n1. Sim\n2. Nao");
    expect(dial("2*2", "923777111")).toBe(USSD_TEXT.cancelled);
    expect(dial("2*1", "923777111")).toBe(USSD_TEXT.sent);
    const [p] = be.listPolicies(t).body as ClientPolicy[];
    expect(p).toMatchObject({ status: "ACTIVA", capital: 50_000 });
    expect((be.smsInbox("923777111").body as SmsMessage[])[0].text).toContain(`Apolice ${p.id} emitida`);

    const t2 = login("923777000");
    be.createFarm(t2, { lat: -16.8, lon: 14.9, areaHa: 1, crop: "MASSANGO" });
    expect(dial("2*1", "923777000")).toBe(USSD_TEXT.failed);
    expect(dial("2", "923777000")).toMatch(/^CON Apolice NS-PAR-2018-\d{6} por pagar/);
    expect(dial("3", "923777000")).toMatch(/por pagar/);
  });

  it("sessão expira em 180 s", () => {
    dial("", SEED_PHONE, "fixa");
    realMs += 181_000;
    expect(dial("1", SEED_PHONE, "fixa")).toBe(USSD_TEXT.expired);
  });

  it("todos os ecrãs vistos: CON/END, ≤ 160 caracteres, sem acentos", () => {
    const phases: ClientDemoPhase[] = ["ADESAO", "EPOCA", "RESULTADO"];
    for (const ph of phases) {
      be.setClientClock({ phase: ph });
      for (const t of ["", "0", "1", "1*1", "1*2", "1*3", "2", "2*1", "2*2", "3", "4", "5", "9*9"]) {
        dial(t);
        dial(t, "923111222");
      }
    }
    for (const s of [...screens, ...Object.values(USSD_TEXT)]) expectValidScreen(s);
    // SMS também sem acentos.
    be.setClientClock({ phase: "RESULTADO" });
    for (const m of be.smsInbox(SEED_PHONE).body as SmsMessage[]) expect(m.text).toMatch(/^[\x20-\x7e\n]*$/);
  });
});
