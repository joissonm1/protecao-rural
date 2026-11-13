import { http, HttpResponse, delay } from "msw";
import type { ApiError, DecisionRequest, LoginRequest, Page } from "@/types";
import { API_BASE } from "@/lib/api/config";
import * as db from "./data";

const url = (path: string) => `${API_BASE}${path}`;
const err = (status: number, body: ApiError) => HttpResponse.json(body, { status });
const PAGE_SIZE = 6;
const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_MS = 15 * 60_000;
const loginAttempts = new Map<string, { failures: number; lockedUntil: number }>();

function paginate<T>(items: T[], page: number, total = items.length): Page<T> {
  const start = (page - 1) * PAGE_SIZE;
  return { items: items.slice(start, start + PAGE_SIZE), total, page, pageSize: PAGE_SIZE };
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

  http.get(url("/admin/policies"), ({ request }) => {
    const sp = new URL(request.url).searchParams;
    const status = sp.get("status");
    const municipio = sp.get("municipio");
    const q = sp.get("q")?.toLowerCase();
    const items = db.policies.filter(
      (p) =>
        (!status || p.status === status) &&
        (!municipio || p.municipio === municipio) &&
        (!q || p.id.toLowerCase().includes(q) || p.clientName.toLowerCase().includes(q)),
    );
    const filtered = Boolean(status || municipio || q);
    return HttpResponse.json(paginate(items, Number(sp.get("page") ?? 1), filtered ? items.length : db.POLICIES_TOTAL));
  }),
  http.get(url("/admin/policies/:id"), ({ params }) => {
    const p = db.policyDetail(String(params.id));
    return p ? HttpResponse.json(p) : err(404, { code: "NAO_ENCONTRADO", message: "Apólice não encontrada." });
  }),

  http.get(url("/admin/claims"), ({ request }) => {
    const sp = new URL(request.url).searchParams;
    const status = sp.get("status");
    const items = db.claims.filter((c) => !status || c.status === status);
    return HttpResponse.json(paginate(items, Number(sp.get("page") ?? 1)));
  }),
  http.get(url("/admin/claims/:id"), ({ params }) => {
    const c = db.claimDetails[String(params.id)];
    return c ? HttpResponse.json(c) : err(404, { code: "NAO_ENCONTRADO", message: "Sinistro não encontrado." });
  }),

  http.get(url("/admin/payments"), () => HttpResponse.json(db.payments)),
  http.post(url("/admin/payments/:id/retry"), ({ params }) => {
    const p = db.payments.find((x) => x.id === params.id);
    if (!p) return err(404, { code: "NAO_ENCONTRADO", message: "Pagamento não encontrado." });
    if (p.attempts >= p.maxAttempts)
      return err(409, { code: "TENTATIVAS_ESGOTADAS", message: "Máximo de 3 tentativas.", rule: "RN-71" });
    return HttpResponse.json({ ...p, attempts: p.attempts + 1, status: "ENVIADO" });
  }),

  http.get(url("/admin/sources"), () => HttpResponse.json(db.sources)),
  http.get(url("/admin/observations"), () => HttpResponse.json(db.observations)),
  http.post(url("/admin/observations/ingest"), () => HttpResponse.json({ accepted: true })),
  http.post(url("/admin/evaluations/run"), () => HttpResponse.json({ claimId: "SN-2019-000123", duplicate: true })),

  http.get(url("/admin/audit"), () => HttpResponse.json(db.audit)),
  http.get(url("/admin/audit/verify"), () =>
    HttpResponse.json({ ok: true, checked: 18_412, since: "2026-11-12T00:00:00Z" }),
  ),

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
    if (body.justification.trim().length < 20)
      return err(422, { code: "JUSTIFICACAO_CURTA", message: "Escreva pelo menos 20 caracteres.", rule: "RN-81" });
    // Caso decidido sai da fila e do alerta do painel (G2).
    db.exceptions.splice(0, db.exceptions.length, ...db.exceptions.filter((e) => e.id !== params.id));
    db.dashboard.attention = db.dashboard.attention.filter((a) => a.caseId !== params.id);
    return HttpResponse.json({ ok: true });
  }),

  /* Modo demonstração */
  http.get(url("/demo/clock"), () => HttpResponse.json(db.demoClock)),
  http.post(url("/demo/clock"), () => HttpResponse.json(db.demoClock)),
  http.get(url("/demo/replay/status"), () =>
    HttpResponse.json({ season: "2018/19", decade: 12, totalDecades: 12, rainMm: 195.3 }),
  ),
  http.post(url("/demo/replay"), () => HttpResponse.json({ season: "2018/19", decade: 1, totalDecades: 12, rainMm: 0 })),
  http.post(url("/demo/failures"), () => HttpResponse.json({ caseId: "SN-2019-000187" })),
  http.post(url("/demo/reset"), () => HttpResponse.json({ ok: true })),
];
