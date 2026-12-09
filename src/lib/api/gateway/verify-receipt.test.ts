import { describe, expect, it } from "vitest";
import { guardRoute } from "@/lib/route-guard";
import { parseReceipt, readReceipt } from "@/lib/receipt";
import { createGateway } from "./index";

/** RN-96 · verificador público: o recibo segue intacto para o backend e a resposta vem no formato do front. */
describe("POST /public/verify-receipt (gateway)", () => {
  const receipt = { policyNumber: "NS-PAR-2026-000001", capitalKz: "100000", indemnityKz: "91760", receiptHash: "abc", windowConfig: { triggerT: "310.0" } };

  function fakeBackend(status: number, body: unknown) {
    const calls: { url: string; init: RequestInit }[] = [];
    const fetchImpl = (async (url: string, init: RequestInit) => {
      calls.push({ url, init });
      return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
    }) as unknown as typeof fetch;
    return { calls, gw: createGateway("http://be/api/v1", fetchImpl) };
  }

  it("envia o recibo sem alterações e sem sessão, e traduz a resposta", async () => {
    const { calls, gw } = fakeBackend(200, { hashValid: false, mathValid: false, recomputedIndemnityKz: "91760", discrepancyKz: "8239" });
    const res = await gw.handle({ method: "POST", path: "/public/verify-receipt", body: receipt });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ hashValid: false, mathValid: false, recomputedIndemnityKz: 91760, discrepancyKz: 8239 });
    expect(calls[0].url).toBe("http://be/api/v1/public/verify-receipt");
    expect(JSON.parse(String(calls[0].init.body))).toEqual(receipt);
    expect((calls[0].init.headers as Record<string, string>).Authorization).toBeUndefined();
  });

  it("passa o erro do backend (campo em falta) com a regra", async () => {
    const { gw } = fakeBackend(400, { code: "INVALID_RECEIPT_PAYLOAD", message: "Campo obrigatório em falta", rule: "RN-96" });
    const res = await gw.handle({ method: "POST", path: "/public/verify-receipt", body: {} });
    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ code: "INVALID_RECEIPT_PAYLOAD", rule: "RN-96" });
  });
});

describe("/verificar e leitura do recibo", () => {
  it("é pública para qualquer perfil e sem sessão", () => {
    expect(guardRoute("/verificar", undefined, "")).toBeNull();
    expect(guardRoute("/verificar", "CLIENT", "")).toBeNull();
  });

  it("recusa texto que não é um objecto JSON", () => {
    expect(parseReceipt("")).toHaveProperty("error");
    expect(parseReceipt("{ partido")).toHaveProperty("error");
    expect(parseReceipt("[1,2]")).toHaveProperty("error");
    expect(parseReceipt('{"a":1}')).toEqual({ receipt: { a: 1 } });
  });

  it("lê os campos do recibo do backend para mostrar", () => {
    const v = readReceipt({
      policyNumber: "NS-1",
      capitalKz: "100000",
      indemnityKz: "91760",
      alreadyPaidKz: "54400",
      netPayableKz: "37360",
      settlementPhase: "FINAL_SETTLEMENT",
      windowConfig: { triggerT: "310.0", exitE: "185.0", startMonthDay: "12-01", endMonthDay: "03-31" },
      observationsSummary: { observedRainfallMm: "195.3", validDays: 12, totalDays: 12 },
      ruleCodesApplied: ["RN-95", "RN-96"],
    });
    expect(v).toMatchObject({ capitalKz: 100000, indemnityKz: 91760, netPayableKz: 37360, triggerMm: 310, exitMm: 185, rainMm: 195.3, rules: ["RN-95", "RN-96"] });
  });
});
