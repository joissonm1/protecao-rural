import { tool } from "ai";
import { z } from "zod";
import { createBackend } from "@/lib/api/gateway/http";
import { SERVER_BACKEND_BASE } from "@/lib/api/config";
import type { Dashboard } from "@/types";
import { withToolLogging, safeToolError } from "./shared";

export function createDashboardTool(token: string) {
  const backend = createBackend(SERVER_BACKEND_BASE);

  return tool({
    description:
      "Consulta os indicadores gerais oficiais da Nossa Proteção Rural: apólices activas, capital exposto, prémios, sinistros/pagamentos e alertas operacionais. Usa os valores agregados devolvidos pelo painel; não calcules totais a partir de listas paginadas.",
    inputSchema: z.object({}),
    execute: withToolLogging("consultar_painel", async () => {
      try {
        const dashboard = await backend.get<Dashboard>("/admin/dashboard", token);

        return {
          season: dashboard.season,
          productVersion: dashboard.productVersion,
          headline: dashboard.headline,
          policies: dashboard.activePolicies,
          exposedCapitalKz: dashboard.exposedCapital,
          premiums: dashboard.premiums,
          payouts: dashboard.payouts,
          paymentsByStatus: dashboard.paymentsByStatus,
          attention: dashboard.attention,
          recentClaims: dashboard.recentClaims,
          rain: {
            triggerMm: dashboard.triggerMm,
            exitMm: dashboard.exitMm,
            series: dashboard.rainSeries,
          },
        };
      } catch (error) {
        console.error("[ai-tool:consultar_painel] Falha ao consultar /admin/dashboard:", error);
        return { error: safeToolError(error) };
      }
    }),
  });
}
