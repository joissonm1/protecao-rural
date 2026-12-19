import { tool } from "ai";
import { z } from "zod";
import { createBackend } from "@/lib/api/gateway/http";
import { SERVER_BACKEND_BASE } from "@/lib/api/config";
import { withToolLogging, safeToolError, type Raw } from "./shared";

export function createPaymentsTool(token: string) {
  const backend = createBackend(SERVER_BACKEND_BASE);
  return tool({
    description: "Consulta pagamentos, estados, referências, tentativas e falhas. Não inicia nem repete pagamentos.",
    inputSchema: z.object({
      pesquisa: z.string().optional().describe("Referência, identificador de pagamento, sinistro ou nome do cliente."),
      estado: z.string().optional().describe("Estado do pagamento."),
    }),
    execute: withToolLogging("consultar_pagamentos", async ({ pesquisa, estado }) => {
      try {
        const [payments, policies] = await Promise.all([
          backend.get<Raw[]>("/admin/payments", token),
          backend.get<Raw[]>("/admin/policies", token).catch(() => [] as Raw[]),
        ]);
        const names = new Map(policies.map((item) => [item.id, item.user?.name ?? "Não indicado"]));
        const needle = pesquisa?.trim().toLocaleLowerCase("pt-PT");
        const filtered = payments.filter((item) =>
          (!estado || item.status === estado) &&
          (!needle || `${item.id} ${item.referenceCode ?? ""} ${item.claimId ?? ""} ${names.get(item.policyId) ?? ""}`.toLocaleLowerCase("pt-PT").includes(needle))
        );
        return {
          total: filtered.length,
          resultados: filtered.slice(0, 30).map((item) => ({
            pagamento: item.id,
            sinistro: item.claimId,
            cliente: names.get(item.policyId) ?? "Não indicado",
            valorKz: item.amountKz,
            estado: item.status,
            referencia: item.referenceCode ?? null,
            tentativas: item.attemptCount ?? 0,
            motivoFalha: item.lastError ?? null,
            actualizadoEm: item.updatedAt ?? null,
          })),
        };
      } catch (error) { return { error: safeToolError(error) }; }
    }),
  });
}
