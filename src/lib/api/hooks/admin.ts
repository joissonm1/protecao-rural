"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { AnnouncementInput, AuditEntity, ClaimStatus, Municipio, PaymentStatus, PolicyStatus, PrecipitationProvince, ProductParams } from "@/types";
import { api, unwrap } from "../client";
import { qk } from "../query-keys";

/** Listas do portal que mudam com o que acontece na app e no USSD: voltam a pedir a cada 15 s (decisão 152). */
export const LIVE = 15_000;

/* G2 Painel */
export const useDashboard = () =>
  useQuery({ queryKey: qk.dashboard, queryFn: () => unwrap(api.GET("/admin/dashboard")), refetchInterval: LIVE });

/* G3 Produto */
export const useProducts = () =>
  useQuery({ queryKey: qk.products.all, queryFn: () => unwrap(api.GET("/admin/products")) });

export const useProduct = (id: string) =>
  useQuery({
    queryKey: qk.products.one(id),
    queryFn: () => unwrap(api.GET("/admin/products/{id}", { params: { path: { id } } })),
  });

export function useSaveDraft(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ v, params }: { v: string; params: ProductParams }) =>
      unwrap(api.PUT("/admin/products/{id}/versions/{v}", { params: { path: { id, v } }, body: params })),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.products.all }),
  });
}

export function useCreateDraft(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: ProductParams) =>
      unwrap(api.POST("/admin/products/{id}/versions", { params: { path: { id } }, body: params })),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.products.all }),
  });
}

export function usePublishVersion(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: string) =>
      unwrap(api.POST("/admin/products/{id}/versions/{v}/publish", { params: { path: { id, v } } })),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.products.all }),
  });
}

/* G4 Carteira */
export type PolicyFilters = {
  status?: PolicyStatus;
  municipio?: Municipio;
  product?: string;
  province?: string;
  q?: string;
  page?: number;
};

/** Decisão 200: contagens da carteira por estado, produto e província (G4). Sem a rota (API antiga), fica em erro e o ecrã segue sem contagens. */
export const usePortfolioSummary = (f: Omit<PolicyFilters, "status" | "page" | "municipio">) =>
  useQuery({
    queryKey: qk.policies.summary(f),
    queryFn: () => unwrap(api.GET("/admin/policies/summary", { params: { query: f } })),
    retry: false,
    refetchInterval: LIVE,
  });

export const usePolicies = (f: PolicyFilters) =>
  useQuery({
    queryKey: qk.policies.list(f),
    queryFn: () => unwrap(api.GET("/admin/policies", { params: { query: f } })),
    refetchInterval: LIVE,
  });

/** Previsão (RN-85, decisão 175): só informa, nunca decide pagamentos. */
export const usePortfolioOutlook = () =>
  useQuery({
    queryKey: qk.outlook.portfolio,
    retry: false,
    staleTime: 5 * 60_000,
    queryFn: () => unwrap(api.GET("/admin/portfolio/rain-outlook")),
  });

export const usePolicyOutlook = (id: string | undefined) =>
  useQuery({
    queryKey: qk.outlook.policy(id ?? ""),
    enabled: Boolean(id),
    retry: false,
    staleTime: 5 * 60_000,
    queryFn: () => unwrap(api.GET("/admin/policies/{id}/rain-outlook", { params: { path: { id: id! } } })),
  });

export const useSourcesOutlook = () =>
  useQuery({
    queryKey: qk.outlook.sources,
    retry: false,
    staleTime: 10 * 60_000,
    queryFn: () => unwrap(api.GET("/admin/sources/rain-outlook")),
  });

export const usePolicy = (id: string | undefined) =>
  useQuery({
    queryKey: qk.policies.one(id ?? ""),
    enabled: Boolean(id),
    queryFn: () => unwrap(api.GET("/admin/policies/{id}", { params: { path: { id: id! } } })),
  });

/* G5 Sinistros (também usado pelo Operador em modo leitura) */
export type ClaimFilters = { status?: ClaimStatus; q?: string; page?: number };

export const useClaims = (f: ClaimFilters) =>
  useQuery({
    queryKey: qk.claims.list(f),
    queryFn: () => unwrap(api.GET("/admin/claims", { params: { query: f } })),
    refetchInterval: LIVE,
  });

export const useClaim = (id: string | undefined) =>
  useQuery({
    queryKey: qk.claims.one(id ?? ""),
    enabled: Boolean(id),
    queryFn: () => unwrap(api.GET("/admin/claims/{id}", { params: { path: { id: id! } } })),
  });

/* G6 Pagamentos */
export const usePayments = (f: { status?: PaymentStatus; q?: string } = {}) =>
  useQuery({
    queryKey: qk.payments.list(f),
    queryFn: () => unwrap(api.GET("/admin/payments", { params: { query: f } })),
    refetchInterval: LIVE,
  });

export function useRetryPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      unwrap(api.POST("/admin/payments/{id}/retry", { params: { path: { id } } })),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.payments.all });
      qc.invalidateQueries({ queryKey: qk.dashboard });
    },
  });
}

/* G7 Fontes */
/** Tarefas automáticas (decisão 180). Sem a rota no backend, o cartão não aparece. */
export const useJobs = () =>
  useQuery({
    queryKey: qk.jobs,
    retry: false,
    refetchInterval: 5 * 60_000,
    queryFn: () => unwrap(api.GET("/admin/jobs")),
  });

/** Corre uma tarefa automática agora (decisão 180; só o Gestor). */
export function useRunJob() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (code: string) => unwrap(api.POST("/admin/jobs/{code}/run", { params: { path: { code } } })),
    onSettled: () => {
      qc.invalidateQueries({ queryKey: qk.jobs });
      qc.invalidateQueries({ queryKey: ["observations"] });
      qc.invalidateQueries({ queryKey: qk.sources });
    },
  });
}

export const useSources = () =>
  useQuery({ queryKey: qk.sources, queryFn: () => unwrap(api.GET("/admin/sources")) });

/** Comparação por época entre a fonte principal e a de confirmação. Valores ilustrativos até a API a fornecer. */
export const useSourceComparison = () =>
  useQuery({ queryKey: qk.sourceComparison, queryFn: () => unwrap(api.GET("/admin/sources/comparison")) });

export const useObservations = (f: { source?: string; from?: string; to?: string; pixel?: string } = {}) =>
  useQuery({
    queryKey: qk.observations(f),
    queryFn: () => unwrap(api.GET("/admin/observations", { params: { query: f } })),
  });

export function useIngest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { sourceId: string; from: string; to: string }) =>
      unwrap(api.POST("/admin/observations/ingest", { body })),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["observations"] }),
  });
}

/* G8 Auditoria */
export const useAudit = (f: { entity?: AuditEntity; id?: string; from?: string; to?: string } = {}) =>
  useQuery({
    queryKey: qk.audit.list(f),
    queryFn: () => unwrap(api.GET("/admin/audit", { params: { query: f } })),
  });

export function useVerifyAudit() {
  return useMutation({ mutationFn: () => unwrap(api.GET("/admin/audit/verify")) });
}

/* v0.3 (19/11) · diferenciais */

/** G7: hierarquia das fontes (estações INAMET → fonte combinada → confirmação independente → evidência). */
export const useSourceHierarchy = () =>
  useQuery({ queryKey: qk.sourceHierarchy, queryFn: () => unwrap(api.GET("/admin/sources/hierarchy")) });

/** O2 e G4: indicadores de evidência de uma apólice (nunca são gatilho). */
export const useIndicators = (policyId: string | undefined, season?: string) =>
  useQuery({
    queryKey: qk.indicators({ policyId, season }),
    enabled: Boolean(policyId),
    queryFn: () => unwrap(api.GET("/admin/indicators", { params: { query: { policy_id: policyId, season } } })),
  });

/** G5 e O2: o que a IA de apoio sinalizou num sinistro (RN-85). Lista vazia = sem sinalização. */
export const useSecondOpinion = (claimId: string | undefined) =>
  useQuery({
    queryKey: qk.secondOpinion(claimId ?? ""),
    enabled: Boolean(claimId),
    queryFn: () => unwrap(api.GET("/admin/second-opinion/flags", { params: { query: { claim_id: claimId } } })),
  });

/** G5: os quatro quadrantes por época (demo 6). */
export const useQuadrants = (productId?: string) =>
  useQuery({
    queryKey: qk.quadrants({ productId }),
    queryFn: () => unwrap(api.GET("/admin/quadrants", { params: { query: { product_id: productId } } })),
  });

/** G10: carteira em stress (pior ano, sinistralidade, resseguro). */
export const usePortfolioStress = (productId?: string) =>
  useQuery({
    queryKey: qk.stress({ productId }),
    queryFn: () => unwrap(api.GET("/admin/portfolio/stress", { params: { query: { product_id: productId } } })),
  });

/** G4: área e cultura estimadas pelo GGPEN contra o declarado. */
export const useLandUse = (farmId: string | undefined) =>
  useQuery({
    queryKey: qk.landUse(farmId ?? ""),
    enabled: Boolean(farmId),
    queryFn: () => unwrap(api.GET("/admin/land-use", { params: { query: { farm_id: farmId! } } })),
  });

/** G4 e O2: perfil de risco do campo (RN-94). */
export const useFarmProfile = (farmId: string | undefined) =>
  useQuery({
    queryKey: qk.farmProfile(farmId ?? ""),
    enabled: Boolean(farmId),
    queryFn: () => unwrap(api.GET("/admin/farm-profile", { params: { query: { farm_id: farmId! } } })),
  });

/** G2: chuva das estações por província, só pela API (decisão 193: as séries do INAMET não vão no bundle). */
export const useStationPrecipitation = (province: PrecipitationProvince | null) =>
  useQuery({
    queryKey: qk.stationPrecipitation(province ?? ""),
    enabled: Boolean(province),
    retry: false,
    staleTime: 60 * 60_000,
    queryFn: () => unwrap(api.GET("/admin/stations/precipitation", { params: { query: { province: province! } } })),
  });

/** Produtos publicados (A piloto, B). */
export const useProductCatalog = () =>
  useQuery({ queryKey: qk.catalog, queryFn: () => unwrap(api.GET("/catalog/products")) });

/* G11 Novidades do Início (decisão 138) */
export const useAdminAnnouncements = () =>
  useQuery({ queryKey: qk.announcements.admin, queryFn: () => unwrap(api.GET("/admin/announcements")) });

export function useSaveAnnouncement() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id?: string; body: AnnouncementInput }) =>
      id
        ? unwrap(api.PATCH("/admin/announcements/{id}", { params: { path: { id } }, body }))
        : unwrap(api.POST("/admin/announcements", { body })),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.announcements.all }),
  });
}

export function useDeleteAnnouncement() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => unwrap(api.DELETE("/admin/announcements/{id}", { params: { path: { id } } })),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.announcements.all }),
  });
}
