import { tool } from "ai";
import { z } from "zod";
import { createBackend } from "@/lib/api/gateway/http";
import { SERVER_BACKEND_BASE } from "@/lib/api/config";
import { withToolLogging, safeToolError, type Raw } from "./shared";

export function createClaimsTool(token: string) {
  const backend = createBackend(SERVER_BACKEND_BASE);
  return tool({
    description: "Consulta sinistros por identificador, número de apólice ou estado, incluindo dados de precipitação, regras e indemnização. Apenas leitura.",
    inputSchema: z.object({
      pesquisa: z.string().optional().describe("Identificador do sinistro ou número da apólice."),
      estado: z.string().optional().describe("Estado do sinistro."),
      pagina: z.number().int().min(1).max(50).optional().default(1),
    }),
    execute: withToolLogging("consultar_sinistros", async ({ pesquisa, estado, pagina }) => {
      try {
        const rows = await backend.get<Raw[]>("/admin/claims", token);
        const needle = pesquisa?.trim().toLocaleLowerCase("pt-PT");
        const filtered = rows.filter((item) =>
          (!estado || item.status === estado) &&
          (!needle || `${item.id} ${item.policy?.policyNumber ?? ""} ${item.policyId ?? ""}`.toLocaleLowerCase("pt-PT").includes(needle))
        );
        const page = pagina ?? 1;
        return {
          total: filtered.length,
          pagina: page,
          resultados: filtered.slice((page - 1) * 10, page * 10).map((item) => ({
            sinistro: item.id,
            apolice: item.policy?.policyNumber ?? item.policyId,
            cliente: item.policy?.user?.name ?? "Não indicado",
            estado: item.status,
            regra: item.ruleCode ?? null,
            precipitacaoDecisaoMm: item.decisionRainfallMm ?? null,
            precipitacaoConfirmacaoMm: item.confirmationRainfallMm ?? null,
            indemnizacaoKz: item.netPayableKz ?? item.indemnityKz ?? null,
            avaliadoEm: item.evaluatedAt ?? null,
          })),
        };
      } catch (error) { return { error: safeToolError(error) }; }
    }),
  });
}
