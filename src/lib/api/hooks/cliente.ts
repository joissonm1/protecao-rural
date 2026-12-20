"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  AcceptQuoteRequest,
  ClientDemoClockRequest,
  ComplaintRequest,
  FarmInput,
  NotificationsReadRequest,
  OtpRequest,
  OtpVerifyRequest,
  PremiumPaymentRequest,
  QuoteRequest,
  VerificationReceipt,
  RegisterRequest,
  UpdateProfileRequest,
} from "@/types";
import { useSession } from "@/stores/session";
import { api, unwrap } from "../client";
import { qk } from "../query-keys";

/*
 * Cliente (agricultor), C1–C8. Erros chegam como ApiRequestError com body ClientApiError
 * ({ code, message, rule, policyId?, attemptsLeft?, retryInSec? }).
 */

/* C1 · Registo e OTP (RN-01). O código OTP nunca vem na resposta: só na caixa de SMS (useSmsInbox). */
export const useRegister = () =>
  useMutation({ mutationFn: (body: RegisterRequest) => unwrap(api.POST("/auth/register", { body })) });

export const useRequestOtp = () =>
  useMutation({ mutationFn: (body: OtpRequest) => unwrap(api.POST("/auth/otp/request", { body })) });

/** Guarda a sessão do perfil C (cookie `pr_role=C`); a página redirecciona para `homeFor("C")` ou `next`. */
export function useVerifyOtp() {
  const qc = useQueryClient();
  const setFarmer = useSession((s) => s.setFarmer);
  return useMutation({
    mutationFn: (body: OtpVerifyRequest) => unwrap(api.POST("/auth/otp/verify", { body })),
    onSuccess: (session) => {
      // Remover (não só invalidar): outro agricultor no mesmo browser nunca vê, nem por instantes, dados em cache do anterior.
      qc.removeQueries({ queryKey: qk.cliente.all });
      setFarmer(session);
    },
  });
}

/* C2 · Lavra (RN-02, RN-03, RN-06) */
export const useCoverageRegions = () =>
  useQuery({
    queryKey: qk.cliente.regions,
    queryFn: () => unwrap(api.GET("/farms/regions")),
    staleTime: Infinity,
  });

/** Culturas com seguro publicado (RN-03); com `province`, só as dessa província. */
export const useCrops = (province?: string | null) =>
  useQuery({
    queryKey: [...qk.cliente.crops, province ?? null],
    queryFn: () => unwrap(api.GET("/farms/crops", province ? { params: { query: { province } } } : {})),
    staleTime: 5 * 60_000,
  });

export const useFarms = () =>
  useQuery({ queryKey: qk.cliente.farms, queryFn: () => unwrap(api.GET("/farms")) });

export function useCreateFarm() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: FarmInput) => unwrap(api.POST("/farms", { body })),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.cliente.farms }),
  });
}

/* C3 · Simulação (RN-07, RN-10 a RN-13) */
/**
 * Produto activo; com `farmId`, o produto da zona e da cultura dessa lavra (decisão 174). Com `productId`, um dos
 * produtos possíveis para a lavra (ex.: a época do feijão); `alternatives` lista-os.
 */
export const useActiveProduct = (farmId?: string | null, productId?: string | null) =>
  useQuery({
    queryKey: [...qk.cliente.product, farmId ?? null, productId ?? null],
    queryFn: () => {
      const query: { farm_id?: string; product_id?: string } = {};
      if (farmId) query.farm_id = farmId;
      if (productId) query.product_id = productId;
      return unwrap(api.GET("/products/active", Object.keys(query).length ? { params: { query } } : {}));
    },
  });

export function useCreateQuote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: QuoteRequest) => unwrap(api.POST("/quotes", { body })),
    onSuccess: (q) => {
      qc.setQueryData(qk.cliente.quotes.one(q.id), q);
      qc.invalidateQueries({ queryKey: qk.cliente.quotes.all });
    },
  });
}

export const useQuote = (id: string | undefined) =>
  useQuery({
    queryKey: qk.cliente.quotes.one(id ?? ""),
    enabled: Boolean(id),
    queryFn: () => unwrap(api.GET("/quotes/{id}", { params: { path: { id: id! } } })),
  });

/* C4 · Condições, aceitação (RN-20) e pagamento do prémio (RN-21, RN-22) */
export const useTerms = () =>
  useQuery({ queryKey: qk.cliente.terms, queryFn: () => unwrap(api.GET("/terms/current")) });

/** Cria a apólice PENDENTE_PAGAMENTO. Erros: SIMULACAO_EXPIRADA (410), JANELA_FECHADA e APOLICE_DUPLICADA (409). */
export function useAcceptQuote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ quoteId, ...body }: AcceptQuoteRequest & { quoteId: string }) =>
      unwrap(api.POST("/quotes/{id}/accept", { params: { path: { id: quoteId } }, body })),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.cliente.policies.all });
      qc.invalidateQueries({ queryKey: qk.cliente.quotes.all });
    },
  });
}

/** Devolve PremiumPayment: ver `status` (CONFIRMADO → apólice ACTIVA; FALHADO → mostrar o estado de erro). */
export function usePayPremium() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ policyId, ...body }: PremiumPaymentRequest & { policyId: string }) =>
      unwrap(api.POST("/policies/{id}/premium-payment", { params: { path: { id: policyId } }, body })),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.cliente.policies.all });
      qc.invalidateQueries({ queryKey: qk.cliente.notifications });
      qc.invalidateQueries({ queryKey: qk.ussd.all });
    },
  });
}

/* C5 · Apólices */
export const useClientPolicies = () =>
  useQuery({ queryKey: qk.cliente.policies.list, queryFn: () => unwrap(api.GET("/policies")) });

export const useClientPolicy = (id: string | undefined) =>
  useQuery({
    queryKey: qk.cliente.policies.one(id ?? ""),
    enabled: Boolean(id),
    queryFn: () => unwrap(api.GET("/policies/{id}", { params: { path: { id: id! } } })),
  });

/* C6 · Chuva */
export const useRainIndex = (policyId: string | undefined) =>
  useQuery({
    queryKey: qk.cliente.policies.index(policyId ?? ""),
    enabled: Boolean(policyId),
    queryFn: () => unwrap(api.GET("/policies/{id}/index", { params: { path: { id: policyId! } } })),
  });

/** Previsão da chuva até ao fim da época (RN-85, decisão 175): só informa. Sem previsão para a estação, fica vazia. */
export const useClientOutlook = (policyId: string | undefined, enabled = true) =>
  useQuery({
    queryKey: qk.outlook.client(policyId ?? ""),
    enabled: Boolean(policyId) && enabled,
    retry: false,
    staleTime: 5 * 60_000,
    queryFn: () => unwrap(api.GET("/policies/{id}/rain-outlook", { params: { path: { id: policyId! } } })),
  });

/* C7 · Avisos e indemnização */
/** C5 · duas camadas da apólice (RN-89). `null` quando a API ainda não tem texto. */
export const usePolicyExplanation = (policyId: string | undefined) =>
  useQuery({
    queryKey: qk.cliente.policies.explanation(policyId ?? ""),
    enabled: Boolean(policyId),
    staleTime: 5 * 60_000,
    queryFn: () => unwrap(api.GET("/policies/{id}/explanation", { params: { path: { id: policyId! } } })),
  });

export const usePolicyClaims = (policyId: string | undefined) =>
  useQuery({
    queryKey: qk.cliente.policies.claims(policyId ?? ""),
    enabled: Boolean(policyId),
    queryFn: () => unwrap(api.GET("/policies/{id}/claims", { params: { path: { id: policyId! } } })),
  });

export const useNotifications = () =>
  useQuery({ queryKey: qk.cliente.notifications, queryFn: () => unwrap(api.GET("/notifications")) });

/** Sem `ids` marca todas como lidas. */
export function useMarkNotificationsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: NotificationsReadRequest = {}) => unwrap(api.POST("/notifications/read", { body })),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.cliente.notifications }),
  });
}

/* Perfil e novidades (decisão 138) */

/** Corrigir o nome. Actualiza a sessão guardada para o cabeçalho mostrar logo o nome novo. */
export function useUpdateProfile() {
  return useMutation({
    mutationFn: (body: UpdateProfileRequest) => unwrap(api.PATCH("/me", { body })),
    onSuccess: (farmer) => {
      const s = useSession.getState();
      if (s.token && s.farmer) s.setFarmer({ token: s.token, expiresAt: "", farmer });
    },
  });
}

export const useAnnouncements = () =>
  useQuery({ queryKey: qk.announcements.all, queryFn: () => unwrap(api.GET("/announcements")), staleTime: 5 * 60_000 });

/* C8 · Reclamação (RN-84) */
export function useCreateComplaint() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: ComplaintRequest) => unwrap(api.POST("/complaints", { body })),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.cliente.notifications });
      qc.invalidateQueries({ queryKey: qk.ussd.all });
    },
  });
}

/* Relógio da demonstração do cliente (só mock): faixa SIMULADO com 3 fases */
/** `enabled: false` fora do modo de demonstração (a rota só existe no mock). */
export const useClientClock = (opts: { enabled?: boolean } = {}) =>
  useQuery({
    queryKey: qk.cliente.clock,
    enabled: opts.enabled ?? true,
    queryFn: () => unwrap(api.GET("/demo/client-clock")),
  });

/** Mudar de fase muda apólices, chuva, avisos, sinistros e SMS: invalida tudo do cliente e do USSD. */
export function useSetClientClock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: ClientDemoClockRequest) => unwrap(api.POST("/demo/client-clock", { body })),
    onSuccess: (clock) => {
      qc.setQueryData(qk.cliente.clock, clock);
      qc.invalidateQueries({ predicate: (q) => (q.queryKey[0] === "cliente" && q.queryKey[1] !== "clock") || q.queryKey[0] === "ussd" });
    },
  });
}

/** RN-96 · página pública /verificar: o servidor refaz o hash e a conta do recibo. Sem sessão. */
export const useVerifyReceipt = () =>
  useMutation({
    mutationFn: (receipt: VerificationReceipt) => unwrap(api.POST("/public/verify-receipt", { body: receipt })),
  });
