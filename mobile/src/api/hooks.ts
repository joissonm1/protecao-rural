import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import type {
  AcceptQuoteRequest,
  ActiveProduct,
  ClientClaim,
  PlainExplanation,
  ClientDemoClock,
  ClientDemoClockRequest,
  ClientNotification,
  ClientPolicy,
  Complaint,
  ComplaintRequest,
  CoverageRegion,
  Farm,
  Farmer,
  FarmerSession,
  FarmInput,
  NotificationsReadRequest,
  OtpRequest,
  OtpRequestResponse,
  OtpVerifyRequest,
  PremiumPayment,
  PremiumPaymentRequest,
  Quote,
  QuoteRequest,
  RainIndex,
  RegisterRequest,
  SmsMessage,
  Terms,
  UssdRequest,
  Announcement,
  UpdateProfileRequest,
  CropOption,
  RainOutlook,
} from "@shared/types";
import { api, get, post } from "./client";
import { API_MOCKING } from "./config";
import { clearOffline, withOfflineCopy } from "./offline";
import { clearSession, getSession, saveSession, useSession } from "./session";
import { setPref } from "@/lib/prefs";

/** Chaves das queries (uma por recurso). */
export const qk = {
  regions: ["farms", "regions"] as const,
  crops: ["farms", "crops"] as const,
  farms: ["farms"] as const,
  product: ["products", "active"] as const,
  quote: (id: string) => ["quotes", id] as const,
  terms: ["terms", "current"] as const,
  policies: ["policies"] as const,
  policy: (id: string) => ["policies", id] as const,
  rain: (id: string) => ["policies", id, "index"] as const,
  claims: (id: string) => ["policies", id, "claims"] as const,
  explanation: (id: string) => ["policies", id, "explanation"] as const,
  notifications: ["notifications"] as const,
  announcements: ["announcements"] as const,
  sms: (phone: string) => ["sms", phone] as const,
  clock: ["demo", "client-clock"] as const,
};

const enc = encodeURIComponent;

/* ---------- C1 · Registo e OTP (públicas) ---------- */

export const useRegister = () =>
  useMutation({ mutationFn: (b: RegisterRequest) => post<Farmer>("/auth/register", b, { auth: false }) });

export const useRequestOtp = () =>
  useMutation({ mutationFn: (b: OtpRequest) => post<OtpRequestResponse>("/auth/otp/request", b, { auth: false }) });

export function useVerifyOtp() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (b: OtpVerifyRequest) => post<FarmerSession>("/auth/otp/verify", b, { auth: false }),
    onSuccess: async (s) => {
      qc.clear();
      await saveSession(s);
      await setPref("hasAccount", true);
    },
  });
}

/** Terminar sessão: apaga token, cópia offline e cache das queries. */
export async function logout(qc: QueryClient) {
  await clearSession("SAIU");
  await clearOffline();
  qc.clear();
}

/* ---------- C2 · Lavra ---------- */

export const useRegions = () => useQuery({ queryKey: qk.regions, queryFn: () => get<CoverageRegion[]>("/farms/regions", { auth: false }), staleTime: Infinity });

/** Culturas com seguro publicado (RN-03), por província. */
export const useCrops = (province?: string | null) =>
  useQuery({
    queryKey: [...qk.crops, province ?? null],
    queryFn: () => get<CropOption[]>(province ? `/farms/crops?province=${encodeURIComponent(province)}` : "/farms/crops", { auth: false }),
    staleTime: 5 * 60_000,
  });

export const useFarms = (enabled = true) => useQuery({ queryKey: qk.farms, queryFn: () => get<Farm[]>("/farms"), enabled });

export function useCreateFarm() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (b: FarmInput) => post<Farm>("/farms", b),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.farms }),
  });
}

/* ---------- C3 · Produto e simulação ---------- */

/** Produto activo; com `farmId`, o da zona e da cultura dessa lavra; com `productId`, a época escolhida (decisão 174). */
export const useActiveProduct = (farmId?: string | null, productId?: string | null) =>
  useQuery({
    queryKey: [...qk.product, farmId ?? null, productId ?? null],
    queryFn: () => {
      const q = new URLSearchParams();
      if (farmId) q.set("farm_id", farmId);
      if (productId) q.set("product_id", productId);
      const s = q.toString();
      return get<ActiveProduct>(s ? `/products/active?${s}` : "/products/active");
    },
  });

export function useCreateQuote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (b: QuoteRequest) => post<Quote>("/quotes", b),
    onSuccess: (q) => qc.setQueryData(qk.quote(q.id), q),
  });
}

export const useQuote = (id: string | undefined) =>
  useQuery({ queryKey: qk.quote(id ?? ""), queryFn: () => get<Quote>(`/quotes/${enc(id!)}`), enabled: Boolean(id) });

/* ---------- C4 · Condições, aceitação e pagamento ---------- */

export const useTerms = () => useQuery({ queryKey: qk.terms, queryFn: () => get<Terms>("/terms/current", { auth: false }) });

export function useAcceptQuote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ quoteId, ...b }: AcceptQuoteRequest & { quoteId: string }) => post<ClientPolicy>(`/quotes/${enc(quoteId)}/accept`, b),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.policies }),
  });
}

export function usePayPremium() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ policyId, ...b }: PremiumPaymentRequest & { policyId: string }) =>
      post<PremiumPayment>(`/policies/${enc(policyId)}/premium-payment`, b),
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: qk.policies });
      void qc.invalidateQueries({ queryKey: qk.notifications });
    },
  });
}

/* ---------- C5–C7 · Apólice, chuva, avisos ---------- */

export function usePolicies() {
  const s = useSession();
  return useQuery({
    queryKey: qk.policies,
    queryFn: () => withOfflineCopy("policies", s!.farmer.id, () => get<ClientPolicy[]>("/policies")),
    enabled: Boolean(s),
  });
}

export const usePolicy = (id: string | undefined) =>
  useQuery({ queryKey: qk.policy(id ?? ""), queryFn: () => get<ClientPolicy>(`/policies/${enc(id!)}`), enabled: Boolean(id) });

export const useRainIndex = (id: string | undefined) =>
  useQuery({ queryKey: qk.rain(id ?? ""), queryFn: () => get<RainIndex>(`/policies/${enc(id!)}/index`), enabled: Boolean(id) });

/** Previsão até ao fim da época (RN-85, decisão 175): só informa. Sem previsão para a estação, fica em erro e não aparece. */
export const useRainOutlook = (id: string | undefined) =>
  useQuery({
    queryKey: ["rain-outlook", id ?? ""],
    queryFn: () => get<RainOutlook>(`/policies/${enc(id!)}/rain-outlook`),
    enabled: Boolean(id),
    retry: false,
    staleTime: 5 * 60_000,
  });

/** C5 · duas camadas da apólice (RN-89). `null` quando a API ainda não tem texto. */
export const usePolicyExplanation = (id: string | undefined) =>
  useQuery({
    queryKey: qk.explanation(id ?? ""),
    queryFn: () => get<PlainExplanation | null>(`/policies/${enc(id!)}/explanation`),
    enabled: Boolean(id),
    staleTime: 5 * 60_000,
  });

export const useClaims = (id: string | undefined) =>
  useQuery({ queryKey: qk.claims(id ?? ""), queryFn: () => get<ClientClaim[]>(`/policies/${enc(id!)}/claims`), enabled: Boolean(id) });

export function useNotifications() {
  const s = useSession();
  return useQuery({
    queryKey: qk.notifications,
    queryFn: () => withOfflineCopy("notifications", s!.farmer.id, () => get<ClientNotification[]>("/notifications")),
    enabled: Boolean(s),
    // Com a app aberta, volta a ler a cada 30 s: um aviso novo vira notificação local (decisão 126).
    refetchInterval: 30_000,
  });
}

export function useMarkNotificationsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (b: NotificationsReadRequest) => post<{ updated: number; unread: number }>("/notifications/read", b),
    onSuccess: (r) => {
      if (r.updated > 0) void qc.invalidateQueries({ queryKey: qk.notifications });
    },
  });
}

/* ---------- Perfil e novidades (decisão 138) ---------- */

/** Corrigir o nome. Guarda o nome novo na sessão (Keychain) para o Perfil e o Início o mostrarem logo. */
export function useUpdateProfile() {
  return useMutation({
    mutationFn: (b: UpdateProfileRequest) => api<Farmer>("PATCH", "/me", b),
    onSuccess: async (farmer) => {
      const s = await getSession();
      if (s) await saveSession({ ...s, farmer });
    },
  });
}

/** Novidades escritas pelo Gestor (G11). Vazio sem rede ou sem rota: o carrossel mostra só as dicas. */
export const useAnnouncements = () =>
  useQuery({ queryKey: qk.announcements, queryFn: () => get<Announcement[]>("/announcements", { auth: false }), staleTime: 10 * 60_000 });

/* ---------- C8 · Reclamação ---------- */

export function useCreateComplaint() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (b: ComplaintRequest) => post<Complaint>("/complaints", b),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.notifications }),
  });
}

/* ---------- USSD, SMS e relógio (simulados) ---------- */

export const useUssd = () =>
  useMutation({ mutationFn: (b: UssdRequest) => post<string>("/ussd/session", b, { auth: false }) });

/** Caixa de SMS simulada. Só existe no modo demonstração. */
export const useSmsInbox = (phone: string | undefined, live = true) =>
  useQuery({
    queryKey: qk.sms(phone ?? ""),
    queryFn: () => get<SmsMessage[]>(`/sms/inbox?phone=${enc(phone!)}`, { auth: false }),
    enabled: API_MOCKING && Boolean(phone),
    refetchInterval: live ? 2000 : false,
  });

export const useClientClock = () =>
  useQuery({ queryKey: qk.clock, queryFn: () => get<ClientDemoClock>("/demo/client-clock", { auth: false }), enabled: API_MOCKING });

export function useSetClientClock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (b: ClientDemoClockRequest) => post<ClientDemoClock>("/demo/client-clock", b, { auth: false }),
    onSuccess: (clock) => {
      qc.setQueryData(qk.clock, clock);
      // Mudar de fase muda chuva, sinistro, avisos e SMS: refrescar tudo o resto (sem esperar).
      void qc.invalidateQueries({ predicate: (q) => q.queryKey[0] !== "demo" });
    },
  });
}
