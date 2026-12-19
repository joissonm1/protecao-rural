import { describe, expect, it, vi } from "vitest";
import { createGateway } from "./index";

/** Decisão 172: com gateway USSD, o simulador fala com `POST {url}/ussd` (contrato Africa's Talking). */
describe("USSD pelo gateway da NOSSA", () => {
  const backend = vi.fn(async () => new Response("CON backend", { status: 200 }));

  it("envia o histórico e o número em E.164 e devolve a resposta CON/END", async () => {
    const gw = vi.fn(async (_url: string, _init?: RequestInit) => new Response("CON Nossa Seguros\n1. Solicitar Apolice", { status: 200 }));
    const g = createGateway("http://be/api/v1", backend as never, { ussd: { url: "/ussd-gw/", fetch: gw as never } });
    const res = await g.handle({ method: "POST", path: "/ussd/session", body: { sessionId: "S1", serviceCode: "*123#", phoneNumber: "923 000 000", text: "1*2" }, token: null });
    expect(res).toMatchObject({ status: 200, contentType: "text/plain", body: "CON Nossa Seguros\n1. Solicitar Apolice" });
    expect(gw.mock.calls[0]![0]).toBe("/ussd-gw/ussd");
    const sent = JSON.parse(String(gw.mock.calls[0]![1]!.body));
    expect(sent).toEqual({ sessionId: "S1", serviceCode: "*123#", phoneNumber: "+244923000000", text: "1*2" });
    expect(backend).not.toHaveBeenCalled();
  });

  it("resposta sem CON/END ou rede em baixo dá erro com mensagem simples", async () => {
    const bad = createGateway("http://be/api/v1", backend as never, { ussd: { url: "/ussd-gw", fetch: (async () => new Response("<html>", { status: 200 })) as never } });
    const r1 = await bad.handle({ method: "POST", path: "/ussd/session", body: { sessionId: "S", serviceCode: "*123#", phoneNumber: "923000000", text: "" }, token: null });
    expect(r1).toMatchObject({ status: 502, body: { code: "USSD_RESPOSTA_INVALIDA" } });
    const down = createGateway("http://be/api/v1", backend as never, { ussd: { url: "/ussd-gw", fetch: (async () => { throw new TypeError("rede"); }) as never } });
    const r2 = await down.handle({ method: "POST", path: "/ussd/session", body: { sessionId: "S", serviceCode: "*123#", phoneNumber: "923000000", text: "" }, token: null });
    expect(r2).toMatchObject({ status: 503, body: { code: "USSD_INDISPONIVEL" } });
  });
});
