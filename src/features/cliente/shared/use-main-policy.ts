"use client";
import { useClientPolicies } from "@/lib/api";

/** Apólice principal do agricultor: a activa mais recente, senão a mais recente. */
export function useMainPolicy() {
  const q = useClientPolicies();
  const list = q.data ?? [];
  const policy = list.find((p) => p.status === "ACTIVA") ?? list[0] ?? null;
  return { ...q, policy, policies: list };
}
