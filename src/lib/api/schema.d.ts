/**
 * MANUAL e temporário: imita o formato que `openapi-typescript` gera.
 * Substituir por `npm run api:types` quando a API publicar /openapi.json.
 * Rotas do Gestor e do Operador (doc 10 §2.1, §2.3–2.5) e do cliente, USSD e SMS (docs/arquivo/victor/plano.md).
 */
import type * as T from "@/types/api";
import type * as C from "@/types/cliente";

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
type Patch<R, B = never, P = never> = { patch: Op<R, never, P, B> };
type Delete<R, P = never> = { delete: Op<R, never, P> };
/** Rota com resposta em texto (USSD: "CON …" / "END …"). Chamar com `parseAs: "text"`. */
type PostText<B> = {
  post: {
    parameters: Params<never, never>;
    requestBody: Json<B>;
    responses: { 200: { content: { "text/plain": string } }; default: Json<T.ApiError> };
  };
};

export interface paths {
  "/auth/login": Post<T.LoginResponse, T.LoginRequest>;
  "/me": Get<T.Me> & Patch<C.Farmer, C.UpdateProfileRequest>;

  "/admin/dashboard": Get<T.Dashboard>;
  "/admin/portfolio/rain-outlook": Get<T.PortfolioOutlook>;
  "/admin/policies/{id}/rain-outlook": Get<T.RainOutlook, never, { id: string }>;
  "/admin/sources/rain-outlook": Get<T.SourcesOutlook>;
  "/admin/products": Get<T.Product[]>;
  "/admin/products/{id}": Get<T.Product, never, { id: string }>;
  "/admin/products/{id}/versions": Post<T.ProductVersion, T.ProductParams, { id: string }>;
  "/admin/products/{id}/versions/{v}": Put<T.ProductVersion, T.ProductParams, { id: string; v: string }>;
  "/admin/products/{id}/versions/{v}/publish": Post<T.ProductVersion, never, { id: string; v: string }>;
  "/admin/policies": Get<
    T.Page<T.PolicySummary>,
    { status?: T.PolicyStatus; municipio?: T.Municipio; product?: string; province?: string; q?: string; page?: number }
  >;
  "/admin/policies/summary": Get<T.PortfolioSummary, { product?: string; province?: string; q?: string }>;
  "/admin/policies/{id}": Get<T.Policy, never, { id: string }>;
  "/admin/claims": Get<T.Page<T.ClaimSummary>, { status?: T.ClaimStatus; q?: string; page?: number }>;
  "/admin/claims/{id}": Get<T.Claim, never, { id: string }>;
  "/admin/payments": Get<T.Payment[], { status?: T.PaymentStatus; q?: string }>;
  "/admin/payments/{id}/retry": Post<T.Payment, never, { id: string }>;
  "/admin/sources": Get<T.DataSource[]>;
  "/admin/jobs": Get<T.AutomationJob[]>;
  "/admin/jobs/{code}/run": Post<T.AutomationJob, never, { code: string }>;
  "/admin/sources/comparison": Get<T.SourceComparisonPoint[]>;
  "/admin/observations": Get<T.Observation[], { source?: string; from?: string; to?: string; pixel?: string }>;
  "/admin/observations/ingest": Post<{ accepted: boolean }, { sourceId: string; from: string; to: string }>;
  "/admin/evaluations/run": Post<{ claimId: string; duplicate: boolean }, { season: string }>;
  "/admin/sources/hierarchy": Get<T.SourceHierarchy>;
  "/admin/indicators": Get<T.EvidenceIndicator[], { policy_id?: string; season?: string }>;
  "/admin/quadrants": Get<T.QuadrantsReport, { product_id?: string; season?: string }>;
  "/admin/second-opinion/flags": Get<T.SecondOpinionFlag[], { claim_id?: string }>;
  "/admin/portfolio/stress": Get<T.PortfolioStress, { product_id?: string; scenario?: string }>;
  "/admin/land-use": Get<T.LandUse, { farm_id: string }>;
  "/admin/farm-profile": Get<T.FarmProfile, { farm_id: string }>;
  "/admin/stations/precipitation": Get<T.StationPrecipitation, { province: T.PrecipitationProvince }>;
  "/catalog/products": Get<T.ProductCatalogItem[]>;
  "/admin/audit": Get<T.AuditEntry[], { entity?: T.AuditEntity; id?: string; from?: string; to?: string }>;
  "/admin/audit/verify": Get<T.AuditVerifyResult>;

  "/ops/exceptions": Get<T.ExceptionCase[], { reason?: T.ExceptionReason }>;
  "/ops/exceptions/{id}": Get<T.ExceptionDetail, never, { id: string }>;
  "/ops/exceptions/{id}/decision": Post<{ ok: true }, T.DecisionRequest, { id: string }>;

  "/demo/clock": Get<T.DemoClock> & Post<T.DemoClock, { date?: string; advance?: "DECADA" | "MES" }>;
  "/demo/replay": Post<T.ReplayStatus, { season: T.ReplaySeason; speed: "decada" }>;
  "/demo/replay/status": Get<T.ReplayStatus>;
  "/demo/failures": Post<{ caseId: string }, { kind: T.FailureKind }>;
  "/demo/reset": Post<{ ok: true; clock: T.DemoClock }>;
  /** SMS simulados enviados pelo backend (códigos de acesso incluídos). Só Gestor. */
  "/demo/sms-outbox": Get<T.DemoSms[]>;
  /** Só mock: trocar o produto da demonstração (A piloto / B). Pedir ao Paulo. */
  "/demo/product": Get<T.DemoProduct> & Post<T.DemoProduct, { productId: string }>;

  /** Público, sem sessão: refaz o hash e a conta de um recibo (RN-96). Página /verificar. */
  /** Duas camadas da apólice (RN-89): a frase simples e o «Ver cálculo» da simulação que a originou. */
  "/policies/{id}/explanation": Get<C.PlainExplanation | null, never, { id: string }>;
  /** Onde está o PDF oficial (gerado pelo backend); o ficheiro descarrega-se com `downloadOfficialPdf`. */
  "/policies/{id}/pdf-link": Get<T.OfficialPdfLink, never, { id: string }>;
  "/public/verify-receipt": Post<T.ReceiptCheck, T.VerificationReceipt>;

  /* Cliente (agricultor) · C1–C8. Erros: C.ClientApiError. */
  "/auth/register": Post<C.Farmer, C.RegisterRequest>;
  "/auth/otp/request": Post<C.OtpRequestResponse, C.OtpRequest>;
  "/auth/otp/verify": Post<C.FarmerSession, C.OtpVerifyRequest>;
  "/farms/regions": Get<C.CoverageRegion[]>;
  /** Culturas com seguro publicado, por província (RN-03). */
  "/farms/crops": Get<C.CropOption[], { province?: string }>;
  "/farms": Get<C.Farm[]> & Post<C.Farm, C.FarmInput>;
  "/products/active": Get<C.ActiveProduct, { farm_id?: string; product_id?: string }>;
  "/quotes": Post<C.Quote, C.QuoteRequest>;
  "/quotes/{id}": Get<C.Quote, never, { id: string }>;
  "/terms/current": Get<C.Terms>;
  "/quotes/{id}/accept": Post<C.ClientPolicy, C.AcceptQuoteRequest, { id: string }>;
  "/policies/{id}/premium-payment": Post<C.PremiumPayment, C.PremiumPaymentRequest, { id: string }>;
  "/policies": Get<C.ClientPolicy[]>;
  "/policies/{id}": Get<C.ClientPolicy, never, { id: string }>;
  "/policies/{id}/index": Get<C.RainIndex, never, { id: string }>;
  "/policies/{id}/rain-outlook": Get<T.RainOutlook, never, { id: string }>;
  "/policies/{id}/claims": Get<C.ClientClaim[], never, { id: string }>;
  "/notifications": Get<C.ClientNotification[]>;
  "/notifications/read": Post<{ updated: number; unread: number }, C.NotificationsReadRequest>;
  "/complaints": Post<C.Complaint, C.ComplaintRequest>;
  "/announcements": Get<C.Announcement[]>;
  "/admin/announcements": Get<C.AdminAnnouncement[]> & Post<C.AdminAnnouncement, C.AnnouncementInput>;
  "/admin/announcements/{id}": Patch<C.AdminAnnouncement, Partial<C.AnnouncementInput>, { id: string }> &
    Delete<{ deleted: boolean }, { id: string }>;

  /* Canal USSD e SMS simulados */
  "/ussd/session": PostText<C.UssdRequest>;
  /** Só mock: caixa de SMS simulada do telefone (o OTP só aparece aqui). */
  "/sms/inbox": Get<C.SmsMessage[], { phone: string }>;
  /** Só mock: relógio da demonstração do cliente (3 fases). */
  "/demo/client-clock": Get<C.ClientDemoClock> & Post<C.ClientDemoClock, C.ClientDemoClockRequest>;
}
