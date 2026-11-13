"use client";
import { useMutation } from "@tanstack/react-query";
import type { LoginRequest } from "@/types";
import { useSession } from "@/stores/session";
import { api, unwrap } from "../client";

/** G1: guarda a sessão e devolve o utilizador (a página redirecciona por perfil). */
export function useLogin() {
  const set = useSession((s) => s.set);
  return useMutation({
    mutationFn: (body: LoginRequest) => unwrap(api.POST("/auth/login", { body })),
    onSuccess: (r) => set(r),
  });
}
