import { describe, expect, it } from "vitest";
import { createGateway } from "./index";

/** PDF oficial: o gateway traduz o número da apólice para o endereço do backend; não descarrega o ficheiro. */
describe("GET /policies/{id}/pdf-link (gateway)", () => {
  const uuid = "6f1c2d3e-0000-4000-8000-000000000001";
  function gateway(policies: unknown[]) {
    const calls: string[] = [];
    const fetchImpl = (async (url: string) => {
      calls.push(url);
      return new Response(JSON.stringify(policies), { status: 200, headers: { "Content-Type": "application/json" } });
    }) as unknown as typeof fetch;
    return { calls, gw: createGateway("http://be/api/v1", fetchImpl) };
  }

  it("devolve o endereço do PDF com o UUID do backend e o nome do ficheiro", async () => {
    const { gw, calls } = gateway([{ id: uuid, policyNumber: "NS-PAR-2026-000001" }]);
    const res = await gw.handle({ method: "GET", path: "/policies/NS-PAR-2026-000001/pdf-link", token: "t" });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ url: `http://be/api/v1/policies/${uuid}/pdf`, filename: "NS-PAR-2026-000001.pdf" });
    expect(calls).toEqual(["http://be/api/v1/policies"]);
  });

  it("apólice desconhecida dá 404 no formato do front", async () => {
    const { gw } = gateway([]);
    const res = await gw.handle({ method: "GET", path: "/policies/NS-PAR-2026-999999/pdf-link", token: "t" });
    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({ code: "APOLICE_NAO_ENCONTRADA" });
  });
});
