/**
 * MANUAL e temporário: imita o formato que `openapi-typescript` gera.
 * Substituir por `npm run api:types` quando a API publicar /openapi.json.
 * Só as rotas usadas pelo Gestor e pelo Operador (doc 10 §2.1, §2.3–2.5).
 */
import type * as T from "@/types/api";

type Json<B> = { content: { "application/json": B } };
type Ok<B> = { 200: Json<B>; default: Json<T.ApiError> };
type Params<Q, P> = { query?: Q; header?: never; cookie?: never } & ([P] extends [never]
  ? { path?: never }
  : { path: P });
type Op<R, Q = never, P = never, B = never> = {
  parameters: Params<Q, P>;
  responses: Ok<R>;
} & ([B] extends [never] ? { requestBody?: never } : { requestBody: Json<B> });
type Get<R, Q = never, P = never> = { get: Op<R, Q, P> };
type Post<R, B = never, P = never> = { post: Op<R, never, P, B> };
type Put<R, B = never, P = never> = { put: Op<R, never, P, B> };

export interface paths {
  "/auth/login": Post<T.LoginResponse, T.LoginRequest>;
  "/me": Get<T.Me>;

  "/admin/dashboard": Get<T.Dashboard>;
  "/admin/products": Get<T.Product[]>;
  "/admin/products/{id}": Get<T.Product, never, { id: string }>;
  "/admin/products/{id}/versions": Post<T.ProductVersion, T.ProductParams, { id: string }>;
  "/admin/products/{id}/versions/{v}": Put<T.ProductVersion, T.ProductParams, { id: string; v: string }>;
  "/admin/products/{id}/versions/{v}/publish": Post<T.ProductVersion, never, { id: string; v: string }>;
  "/admin/policies": Get<
    T.Page<T.PolicySummary>,
    { status?: T.PolicyStatus; municipio?: T.Municipio; q?: string; page?: number }
  >;
  "/admin/policies/{id}": Get<T.Policy, never, { id: string }>;
  "/admin/claims": Get<T.Page<T.ClaimSummary>, { status?: T.ClaimStatus; q?: string; page?: number }>;
  "/admin/claims/{id}": Get<T.Claim, never, { id: string }>;
  "/admin/payments": Get<T.Payment[], { status?: T.PaymentStatus; q?: string }>;
  "/admin/payments/{id}/retry": Post<T.Payment, never, { id: string }>;
  "/admin/sources": Get<T.DataSource[]>;
  "/admin/sources/comparison": Get<T.SourceComparisonPoint[]>;
  "/admin/observations": Get<T.Observation[], { source?: string; from?: string; to?: string; pixel?: string }>;
  "/admin/observations/ingest": Post<{ accepted: boolean }, { sourceId: string; from: string; to: string }>;
  "/admin/evaluations/run": Post<{ claimId: string; duplicate: boolean }, { season: string }>;
  "/admin/audit": Get<T.AuditEntry[], { entity?: T.AuditEntity; id?: string; from?: string; to?: string }>;
  "/admin/audit/verify": Get<T.AuditVerifyResult>;

  "/ops/exceptions": Get<T.ExceptionCase[], { reason?: T.ExceptionReason }>;
  "/ops/exceptions/{id}": Get<T.ExceptionCase & { claim: T.Claim }, never, { id: string }>;
  "/ops/exceptions/{id}/decision": Post<{ ok: true }, T.DecisionRequest, { id: string }>;

  "/demo/clock": Get<T.DemoClock> & Post<T.DemoClock, { date?: string; advance?: "DECADA" | "MES" }>;
  "/demo/replay": Post<T.ReplayStatus, { season: T.ReplaySeason; speed: "decada" }>;
  "/demo/replay/status": Get<T.ReplayStatus>;
  "/demo/failures": Post<{ caseId: string }, { kind: T.FailureKind }>;
  "/demo/reset": Post<{ ok: true; clock: T.DemoClock }>;
}
