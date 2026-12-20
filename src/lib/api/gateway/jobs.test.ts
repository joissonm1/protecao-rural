import { describe, expect, it } from "vitest";
import { createGateway } from "./index";

/** Decisão 180: tarefas automáticas do backend no G7 e no G2. */
function gateway(body: unknown, status = 200) {
  const fetchImpl = (async () =>
    new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } })) as unknown as typeof fetch;
  return createGateway("http://be/api/v1", fetchImpl);
}

describe("GET /admin/jobs", () => {
  it("normaliza o estado e mantém as datas", async () => {
    const res = await gateway([
      { code: "ingest_primary", label: "Recolha CHIRPS", schedule: "0 1 * * *", lastRunAt: "2026-12-20T01:00:00Z", lastStatus: "OK", nextRunAt: "2026-12-21T01:00:00Z" },
      { code: "outlook", label: "Previsão", schedule: "0 6 1 * *", lastStatus: "ESTRANHO" },
    ]).handle({ method: "GET", path: "/admin/jobs", token: "t" });
    expect(res.status).toBe(200);
    const jobs = res.body as { code: string; lastStatus: string; nextRunAt?: string }[];
    expect(jobs[0]).toMatchObject({ code: "ingest_primary", lastStatus: "OK", nextRunAt: "2026-12-21T01:00:00Z" });
    expect(jobs[1].lastStatus).toBe("NUNCA");
  });

  it("sem a rota no backend devolve o erro (o cartão esconde-se)", async () => {
    const res = await gateway({ code: "NOT_FOUND", message: "x" }, 404).handle({ method: "GET", path: "/admin/jobs", token: "t" });
    expect(res.status).toBe(404);
  });
});
