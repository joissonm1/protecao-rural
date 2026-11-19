import { http, HttpResponse, delay } from "msw";
import type { ApiError, DecisionRequest, FailureKind, LoginRequest, Page, ProductParams, Role } from "@/types";
import { DEMO_MODE } from "@/lib/demo-mode";
import { API_BASE } from "@/lib/api/config";
import * as db from "./data";
import { clienteHandlers } from "./handlers-cliente";
import { handlersV3 } from "./handlers-v3";
import { resetDemoProduct } from "./data-v3";

const url = (path: string) => `${API_BASE}${path}`;
const err = (status: number, body: ApiError) => HttpResponse.json(body, { status });
const PAGE_SIZE = 6;
const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_MS = 15 * 60_000;
const loginAttempts = new Map<string, { failures: number; lockedUntil: number }>();

function paginate<T>(items: T[], page: number): Page<T> {
  const start = (page - 1) * PAGE_SIZE;
  return { items: items.slice(start, start + PAGE_SIZE), total: items.length, page, pageSize: PAGE_SIZE };
}

/** As rotas `/demo/*` só existem com DEMO_MODE ligado (aqui, `NEXT_PUBLIC_DEMO_MODE`); fora dele a API recusa. */
function demoOnly<A extends Parameters<Parameters<typeof http.get>[1]>[0]>(resolver: (a: A) => Response | Promise<Response>) {
  return (a: A) =>
    DEMO_MODE ? resolver(a) : err(404, { code: "DEMO_DESLIGADO", message: "Modo de demonstração desligado neste ambiente." });
}

export const handlers = [
  /* Autenticação */
  /* G1: 5 tentativas falhadas → bloqueio de 15 minutos (BE-03, rate limit no login). */
  http.post(url("/auth/login"), async ({ request }) => {
    await delay(300);
    const { email, password } = (await request.json()) as LoginRequest;
    const key = email.trim().toLowerCase();
    const state = loginAttempts.get(key) ?? { failures: 0, lockedUntil: 0 };
    if (state.lockedUntil > Date.now()) {
      return err(429, {
        code: "LOGIN_BLOQUEADO",
        message: `Acesso bloqueado após ${MAX_LOGIN_ATTEMPTS} tentativas. Tente de novo às ${new Date(state.lockedUntil).toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" })}.`,
      });
    }
    const u = db.users.find((x) => x.email === key && x.password === password);
    if (!u) {
      state.failures += 1;
      if (state.failures >= MAX_LOGIN_ATTEMPTS) {
        state.failures = 0;
        state.lockedUntil = Date.now() + LOCK_MS;
      }
      loginAttempts.set(key, state);
      return err(401, {
        code: "LOGIN_INVALIDO",
        message: `Email ou palavra-passe errados. Depois de ${MAX_LOGIN_ATTEMPTS} tentativas o acesso fica bloqueado 15 minutos.`,
      });
    }
    loginAttempts.delete(key);
    const { password: _omit, ...user } = u;
    void _omit;
    return HttpResponse.json({ token: `mock-${u.id}`, expiresAt: new Date(Date.now() + 30 * 60_000).toISOString(), user });
  }),

  /* Gestor */
  http.get(url("/admin/dashboard"), () => HttpResponse.json(db.dashboard)),
  http.get(url("/admin/products"), () => HttpResponse.json([db.product])),
  http.get(url("/admin/products/:id"), () => HttpResponse.json(db.product)),
  http.post(url("/admin/products/:id/versions"), async ({ request }) => {
    await delay(300);
    return HttpResponse.json(db.createDraft((await request.json()) as ProductParams));
  }),
  http.put(url("/admin/products/:id/versions/:v"), async ({ request, params }) => {
    await delay(300);
    const v = db.saveDraft(String(params.v), (await request.json()) as ProductParams);
    return v ? HttpResponse.json(v) : err(409, { code: "VERSAO_NAO_EDITAVEL", message: "Só o rascunho pode ser editado.", rule: "RN-23" });
  }),
  http.post(url("/admin/products/:id/versions/:v/publish"), async ({ params }) => {
    await delay(300);
    const v = db.publishDraft(String(params.v));
    return v ? HttpResponse.json(v) : err(409, { code: "VERSAO_NAO_EDITAVEL", message: "Só o rascunho pode ser publicado.", rule: "RN-23" });
  }),

  http.get(url("/admin/policies"), ({ request }) => {
    const sp = new URL(request.url).searchParams;
    const status = sp.get("status");
    const municipio = sp.get("municipio");
    const q = sp.get("q")?.trim().toLowerCase();
    const qDigits = q?.replace(/\D/g, "");
    const items = db.policies.filter(
      (p) =>
        (!status || p.status === status) &&
        (!municipio || p.municipio === municipio) &&
        (!q ||
          p.id.toLowerCase().includes(q) ||
          p.clientName.toLowerCase().includes(q) ||
          (qDigits && db.policyPhone(p.id).replace(/\D/g, "").includes(qDigits))),
    );
    return HttpResponse.json(paginate(items, Number(sp.get("page") ?? 1)));
  }),
  http.get(url("/admin/policies/:id"), ({ params }) => {
    const p = db.policyDetail(String(params.id));
    return p ? HttpResponse.json(p) : err(404, { code: "NAO_ENCONTRADO", message: "Apólice não encontrada." });
  }),

  http.get(url("/admin/claims"), ({ request }) => {
    const sp = new URL(request.url).searchParams;
    const status = sp.get("status");
    const q = sp.get("q")?.trim().toLowerCase();
    const items = db.claims.filter(
      (c) => (!status || c.status === status) && (!q || c.id.toLowerCase().includes(q) || c.policyId.toLowerCase().includes(q)),
    );
    return HttpResponse.json(paginate(items, Number(sp.get("page") ?? 1)));
  }),
  http.get(url("/admin/claims/:id"), ({ params }) => {
    const c = db.claimDetails[String(params.id)];
    return c ? HttpResponse.json(c) : err(404, { code: "NAO_ENCONTRADO", message: "Sinistro não encontrado." });
  }),

  http.get(url("/admin/payments"), ({ request }) => {
    const sp = new URL(request.url).searchParams;
    const status = sp.get("status");
    const q = sp.get("q")?.trim().toLowerCase();
    return HttpResponse.json(
      db.payments.filter(
        (p) =>
          (!status || p.status === status) &&
          (!q || [p.id, p.claimId, p.clientName, p.reference ?? ""].some((v) => v.toLowerCase().includes(q))),
      ),
    );
  }),
  http.post(url("/admin/payments/:id/retry"), async ({ params }) => {
    await delay(300);
    const p = db.retryPayment(String(params.id));
    if (!p) return err(404, { code: "NAO_ENCONTRADO", message: "Pagamento não encontrado." });
    return HttpResponse.json(p);
  }),

  http.get(url("/admin/sources"), () => HttpResponse.json(db.sources)),
  http.get(url("/admin/sources/comparison"), () => HttpResponse.json(db.sourceComparison)),
  http.get(url("/admin/observations"), () => HttpResponse.json(db.observations)),
  http.post(url("/admin/observations/ingest"), () => HttpResponse.json({ accepted: true })),
  http.post(url("/admin/evaluations/run"), () => HttpResponse.json({ claimId: "SN-2019-000123", duplicate: true })),

  http.get(url("/admin/audit"), ({ request }) => {
    const sp = new URL(request.url).searchParams;
    const entity = sp.get("entity");
    const id = sp.get("id")?.trim().toLowerCase();
    // "from" e "to" chegam como AAAA-MM-DD (dia inteiro, hora de Angola ≈ UTC+1).
    const from = sp.get("from") ? new Date(`${sp.get("from")}T00:00:00+01:00`).getTime() : -Infinity;
    const to = sp.get("to") ? new Date(`${sp.get("to")}T23:59:59.999+01:00`).getTime() : Infinity;
    return HttpResponse.json(
      db.audit.filter((a) => {
        const t = new Date(a.at).getTime();
        return (!entity || a.entity === entity) && (!id || a.entityId.toLowerCase().includes(id)) && t >= from && t <= to;
      }),
    );
  }),
  // A cadeia verifica-se na API; o frontend só mostra o resultado.
  http.get(url("/admin/audit/verify"), () => HttpResponse.json(db.verifyAuditChain())),

  /* Operador */
  http.get(url("/ops/exceptions"), ({ request }) => {
    const reason = new URL(request.url).searchParams.get("reason");
    return HttpResponse.json(db.exceptions.filter((e) => !reason || e.reason === reason));
  }),
  http.get(url("/ops/exceptions/:id"), ({ params }) => {
    const e = db.exceptions.find((x) => x.id === params.id);
    const claim = db.claimDetails[String(params.id)];
    return e && claim ? HttpResponse.json({ ...e, claim }) : err(404, { code: "NAO_ENCONTRADO", message: "Caso não encontrado." });
  }),
  http.post(url("/ops/exceptions/:id/decision"), async ({ request, params }) => {
    await delay(300);
    const body = (await request.json()) as DecisionRequest;
    const id = String(params.id);
    const actor = db.actorOf(request.headers.get("Authorization"));
    const e = db.exceptions.find((x) => x.id === id);
    if (!actor) return err(401, { code: "NAO_AUTENTICADO", message: "Sessão inválida." });
    if (!e) return err(404, { code: "NAO_ENCONTRADO", message: "Caso não encontrado ou já decidido." });
    // O perfil valida-se aqui, não só na UI: o limite de carteira é do Gestor (RN-54); os restantes casos, do Operador.
    const allowed: Role = e.reason === "LIMITE_CARTEIRA" ? "G" : "O";
    if (actor.role !== allowed)
      return err(403, {
        code: "PERFIL_SEM_PERMISSAO",
        message: allowed === "G" ? "O limite de carteira é decidido pelo Gestor." : "Só o Operador decide este caso.",
        rule: e.reason === "LIMITE_CARTEIRA" ? "RN-54" : "RN-81",
      });
    if (body.justification.trim().length < 20)
      return err(422, { code: "JUSTIFICACAO_CURTA", message: "Escreva pelo menos 20 caracteres.", rule: "RN-81" });
    if (body.decision === "AGUARDAR" && !body.waitUntil)
      return err(422, { code: "PRAZO_EM_FALTA", message: "Indique até quando aguardar.", rule: "RN-81" });
    db.decideException(id, { ...body, justification: body.justification.trim() }, actor.login);
    return HttpResponse.json({ ok: true });
  }),

  /* Modo demonstração */
  http.get(url("/demo/clock"), demoOnly(() => HttpResponse.json(db.demoClock))),
  http.post(url("/demo/clock"), demoOnly(async ({ request }) =>
    HttpResponse.json(db.setDemoClock((await request.json()) as { date?: string; advance?: "DECADA" | "MES" })),
  )),
  http.get(url("/demo/replay/status"), demoOnly(() => HttpResponse.json(db.replayStatus(true)))),
  http.post(url("/demo/replay"), demoOnly(async ({ request }) => {
    const { season } = (await request.json()) as { season: keyof typeof db.REPLAY_SEASONS };
    return HttpResponse.json(db.startReplay(season));
  })),
  http.post(url("/demo/failures"), demoOnly(async ({ request }) => {
    await delay(300);
    return HttpResponse.json(db.injectFailure(((await request.json()) as { kind: FailureKind }).kind));
  })),
  http.post(url("/demo/reset"), demoOnly(async () => {
    await delay(300);
    resetDemoProduct();
    return HttpResponse.json({ ok: true, clock: db.resetDemo() });
  })),

  /* v0.3: fontes, segunda opinião, quadrantes, stress, GGPEN, produtos: src/mocks/handlers-v3.ts */
  ...handlersV3,

  /* Cliente (agricultor), USSD e SMS: src/mocks/handlers-cliente.ts */
  ...clienteHandlers,
];
