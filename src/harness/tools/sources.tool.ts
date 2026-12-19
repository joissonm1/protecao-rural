import { tool } from "ai";
import { z } from "zod";
import { createBackend } from "@/lib/api/gateway/http";
import { SERVER_BACKEND_BASE } from "@/lib/api/config";
import { withToolLogging, safeToolError, type Raw } from "./shared";

export function createSourcesTool(token: string) {
  const backend = createBackend(SERVER_BACKEND_BASE);
  return tool({
    description: "Consulta disponibilidade, hierarquia e comparação das fontes meteorológicas e de evidência usadas na Proteção Rural.",
    inputSchema: z.object({
      incluirComparacao: z.boolean().optional().default(false).describe("Incluir divergências entre fontes."),
    }),
    execute: withToolLogging("consultar_fontes_dados", async ({ incluirComparacao }) => {
      try {
        const [sources, hierarchy, comparison] = await Promise.all([
          backend.get<Raw[]>("/admin/sources", token),
          backend.get<Raw[]>("/admin/sources/hierarchy", token),
          incluirComparacao ? backend.get<Raw>("/admin/sources/comparison", token) : Promise.resolve(null),
        ]);
        return {
          fontes: sources.map((item) => ({
            codigo: item.code, nome: item.name, disponivel: Boolean(item.available),
            activa: Boolean(item.isActive), degradada: Boolean(item.degraded),
            ultimaIngestao: item.lastIngestedAt ?? null, prioridade: item.priority, papel: item.role,
          })),
          hierarquia: hierarchy.map((item) => ({
            codigo: item.code, nome: item.name, papel: item.role,
            prioridade: item.rank ?? item.priority, disponivel: Boolean(item.available), regra: item.ruleCode ?? null,
          })),
          comparacao: comparison,
        };
      } catch (error) { return { error: safeToolError(error) }; }
    }),
  });
}
