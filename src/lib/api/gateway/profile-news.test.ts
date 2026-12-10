import { describe, expect, it } from "vitest";
import { createGateway } from "./index";

/** Decisão 138: avisos lidos no backend, corrigir o nome e novidades do Início. */
function fakeBackend(routes: Record<string, unknown>) {
  const calls: { method: string; url: string; body: unknown }[] = [];
  const fetchImpl = (async (url: string, init: RequestInit) => {
    const path = url.replace("http://be/api/v1", "").split("?")[0];
    calls.push({ method: init.method ?? "GET", url: path, body: init.body ? JSON.parse(String(init.body)) : undefined });
    const key = `${init.method ?? "GET"} ${path}`;
    const body = routes[key];
    if (body === undefined) return new Response(JSON.stringify({ code: "NOT_FOUND", message: "x" }), { status: 404 });
    return new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } });
  }) as unknown as typeof fetch;
  return { calls, gw: createGateway("http://be/api/v1", fetchImpl) };
}

const notice = (id: string, readAt: string | null) => ({
  id,
  messageType: "PAYOUT_CONFIRMED",
  summaryText: "Pagamento enviado.",
  createdAt: "2026-12-09T08:00:00.000Z",
  policyId: null,
  readAt,
});

describe("avisos lidos (backend)", () => {
  it("lê o readAt do backend", async () => {
    const { gw } = fakeBackend({ "GET /notifications": [notice("a", "2026-12-09T09:00:00.000Z"), notice("b", null)], "GET /policies": [] });
    const res = await gw.handle({ method: "GET", path: "/notifications", token: "t" });
    expect((res.body as { id: string; read: boolean }[]).map((n) => [n.id, n.read])).toEqual([
      ["a", true],
      ["b", false],
    ]);
  });

  it("marca no backend só os que estão por ler", async () => {
    const { gw, calls } = fakeBackend({
      "GET /notifications": [notice("a", "2026-12-09T09:00:00.000Z"), notice("b", null)],
      "GET /policies": [],
      "POST /notifications/read": { updated: 1, unread: 0 },
    });
    const res = await gw.handle({ method: "POST", path: "/notifications/read", body: {}, token: "t" });
    expect(calls.find((c) => c.method === "POST")?.body).toEqual({ ids: ["b"] });
    expect(res.body).toEqual({ updated: 1, unread: 0 });
  });

  it("sem rede no POST fica a cópia local", async () => {
    const { gw } = fakeBackend({ "GET /notifications": [notice("b", null)], "GET /policies": [] });
    const res = await gw.handle({ method: "POST", path: "/notifications/read", body: { ids: ["b"] }, token: "t" });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ updated: 1, unread: 0 });
  });
});

describe("perfil e novidades", () => {
  it("PATCH /me devolve o agricultor com o nome novo", async () => {
    const { gw, calls } = fakeBackend({
      "PATCH /me": { id: "u1", name: "Maria Shikongo", phone: "+244923456789", documentId: "000000003CN003", createdAt: "2026-12-01T00:00:00.000Z" },
    });
    const res = await gw.handle({ method: "PATCH", path: "/me", body: { name: "  Maria Shikongo " }, token: "t" });
    expect(calls[0].body).toEqual({ name: "Maria Shikongo" });
    expect(res.body).toMatchObject({ id: "u1", name: "Maria Shikongo", phone: "923456789" });
  });

  it("novidades: chave de imagem desconhecida fica sem imagem e a ligação precisa de texto", async () => {
    const { gw } = fakeBackend({
      "GET /announcements": [
        { id: "n1", title: "Inscrições", body: "Na cooperativa.", tag: "Campanha", imageKey: "campo", linkLabel: "Saber mais", linkUrl: "https://exemplo.ao" },
        { id: "n2", title: "Outra", body: "Texto.", tag: "", imageKey: "inventada", linkLabel: null, linkUrl: "https://x.ao" },
      ],
    });
    const res = await gw.handle({ method: "GET", path: "/announcements" });
    expect(res.body).toEqual([
      { id: "n1", title: "Inscrições", body: "Na cooperativa.", tag: "Campanha", imageKey: "campo", link: { label: "Saber mais", url: "https://exemplo.ao" } },
      { id: "n2", title: "Outra", body: "Texto.", tag: "Novidade", imageKey: null, link: null },
    ]);
  });

  it("novidades: sem rota no backend devolve lista vazia", async () => {
    const { gw } = fakeBackend({});
    const res = await gw.handle({ method: "GET", path: "/announcements" });
    expect(res.body).toEqual([]);
  });
});
