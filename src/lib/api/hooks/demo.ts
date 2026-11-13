"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { FailureKind, ReplaySeason } from "@/types";
import { api, unwrap } from "../client";
import { qk } from "../query-keys";

/* G9 Modo demonstração (só com DEMO_MODE=true na API) */
export const useDemoClock = () =>
  useQuery({ queryKey: qk.demo.clock, queryFn: () => unwrap(api.GET("/demo/clock")) });

export function useSetDemoClock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { date?: string; advance?: "DECADA" | "MES" }) =>
      unwrap(api.POST("/demo/clock", { body })),
    onSuccess: () => qc.invalidateQueries(),
  });
}

export const useReplayStatus = () =>
  useQuery({ queryKey: qk.demo.replay, queryFn: () => unwrap(api.GET("/demo/replay/status")) });

export function useStartReplay() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (season: ReplaySeason) =>
      unwrap(api.POST("/demo/replay", { body: { season, speed: "decada" } })),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.demo.replay }),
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
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.exceptions.all }),
  });
}

export function useResetDemo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => unwrap(api.POST("/demo/reset")),
    onSuccess: () => qc.invalidateQueries(),
  });
}
