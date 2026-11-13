"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { DecisionRequest, ExceptionReason } from "@/types";
import { api, unwrap } from "../client";
import { qk } from "../query-keys";

/* O1 Fila de excepções */
export const useExceptions = (f: { reason?: ExceptionReason } = {}) =>
  useQuery({
    queryKey: qk.exceptions.list(f),
    queryFn: () => unwrap(api.GET("/ops/exceptions", { params: { query: f } })),
  });

/* O2 Caso */
export const useExceptionCase = (id: string) =>
  useQuery({
    queryKey: qk.exceptions.one(id),
    queryFn: () => unwrap(api.GET("/ops/exceptions/{id}", { params: { path: { id } } })),
  });

export function useDecide(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: DecisionRequest) =>
      unwrap(api.POST("/ops/exceptions/{id}/decision", { params: { path: { id } }, body })),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.exceptions.all });
      qc.invalidateQueries({ queryKey: qk.claims.all });
      qc.invalidateQueries({ queryKey: qk.audit.all });
      qc.invalidateQueries({ queryKey: qk.dashboard });
    },
  });
}
