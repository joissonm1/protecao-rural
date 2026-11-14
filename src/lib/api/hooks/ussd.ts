"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { UssdRequest } from "@/types";
import { api, unwrap } from "../client";
import { qk } from "../query-keys";

/* Simulador USSD (/ussd) e caixa de SMS simulada */

/**
 * Envia o texto acumulado ("", "1", "1*2"…) e devolve o ecrã em texto: "CON …" (continua) ou "END …" (termina).
 * Aderir pelo USSD cria e paga apólices: invalida também os dados do cliente.
 */
export function useUssdSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: UssdRequest) => unwrap(api.POST("/ussd/session", { body, parseAs: "text" })),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.ussd.all });
      qc.invalidateQueries({ queryKey: qk.cliente.all });
    },
  });
}

/** Caixa de SMS simulada do telefone (só mock). O código OTP aparece só aqui. */
export const useSmsInbox = (phone: string | undefined, opts: { refetchInterval?: number | false } = {}) =>
  useQuery({
    queryKey: qk.ussd.sms(phone ?? ""),
    enabled: Boolean(phone),
    queryFn: () => unwrap(api.GET("/sms/inbox", { params: { query: { phone: phone! } } })),
    refetchInterval: opts.refetchInterval ?? 3000,
  });
