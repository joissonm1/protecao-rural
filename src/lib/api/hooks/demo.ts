"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { DEMO_MODE } from "@/lib/demo-mode";
import { useDemoClockStore } from "@/stores/demo-clock";
import type { DemoClock, FailureKind, ReplaySeason, ReplayStatus } from "@/types";
import { api, unwrap } from "../client";
import { qk } from "../query-keys";

/* G9 Modo demonstração (só com DEMO_MODE=true na API) */
/** `enabled`: o backend só deixa o Gestor ler o relógio; o Operador fica na hora real sem pedir (evita 403). */
export const useDemoClock = (enabled = true) =>
  useQuery({ queryKey: qk.demo.clock, queryFn: () => unwrap(api.GET("/demo/clock")), enabled });

/** Muda o relógio e actualiza o store Zustand (DemoBand e telas) com a resposta. */
export function useSetDemoClock() {
  const qc = useQueryClient();
  const setClock = useDemoClockStore((s) => s.setClock);
  return useMutation({
    mutationFn: (body: { date?: string; advance?: "DECADA" | "MES" }) =>
      unwrap(api.POST("/demo/clock", { body })),
    onSuccess: (clock: DemoClock) => {
      setClock(clock);
      qc.setQueryData(qk.demo.clock, clock);
      qc.invalidateQueries({ predicate: (q) => q.queryKey[0] !== "demo" });
    },
  });
}

/** SMS simulados (G9): actualiza a cada 5 s, para o código de acesso aparecer logo depois de o pedir na app. */
export const useDemoSms = () =>
  useQuery({ queryKey: qk.demo.sms, queryFn: () => unwrap(api.GET("/demo/sms-outbox")), refetchInterval: 5000 });

/** Progresso da repetição; volta a perguntar enquanto a época não chegar à última década. */
export const useReplayStatus = () =>
  useQuery({
    queryKey: qk.demo.replay,
    queryFn: () => unwrap(api.GET("/demo/replay/status")),
    refetchInterval: (q) => {
      const d = q.state.data as ReplayStatus | undefined;
      return d?.season && d.decade < d.totalDecades ? 1200 : false;
    },
  });

export function useStartReplay() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (season: ReplaySeason) =>
      unwrap(api.POST("/demo/replay", { body: { season, speed: "decada" } })),
    onSuccess: (status: ReplayStatus) => {
      qc.setQueryData(qk.demo.replay, status);
      qc.invalidateQueries({ queryKey: qk.demo.replay });
    },
  });
}

/** Idempotente: correr de novo devolve `duplicate: true` (RN-51). */
export function useRunEvaluation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (season: string) => unwrap(api.POST("/admin/evaluations/run", { body: { season } })),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.claims.all }),
  });
}

export function useInjectFailure() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (kind: FailureKind) => unwrap(api.POST("/demo/failures", { body: { kind } })),
    onSuccess: () => {
      // O caso novo aparece na fila do Operador (O1), na lista de sinistros e nos alertas do painel.
      qc.invalidateQueries({ queryKey: qk.exceptions.all });
      qc.invalidateQueries({ queryKey: qk.claims.all });
      qc.invalidateQueries({ queryKey: qk.dashboard });
    },
  });
}

export function useResetDemo() {
  const qc = useQueryClient();
  const setClock = useDemoClockStore((s) => s.setClock);
  return useMutation({
    mutationFn: () => unwrap(api.POST("/demo/reset")),
    onSuccess: (r) => {
      setClock(r.clock);
      qc.invalidateQueries();
    },
  });
}

/** G9: produto em uso na demonstração (A piloto ou B). Só mock até o Paulo expor a rota. */
export const useDemoProduct = () =>
  useQuery({ queryKey: qk.demo.product, enabled: DEMO_MODE, queryFn: () => unwrap(api.GET("/demo/product")) });

export function useSetDemoProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (productId: string) => unwrap(api.POST("/demo/product", { body: { productId } })),
    onSuccess: (p) => {
      qc.setQueryData(qk.demo.product, p);
      qc.invalidateQueries({ predicate: (q) => q.queryKey[0] !== "demo" });
    },
  });
}
