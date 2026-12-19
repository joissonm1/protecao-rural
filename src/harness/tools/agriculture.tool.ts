import { tool } from "ai";
import { z } from "zod";
import { createBackend } from "@/lib/api/gateway/http";
import { SERVER_BACKEND_BASE } from "@/lib/api/config";
import { withToolLogging, safeToolError, type Raw } from "./shared";

export function createAgricultureTool(token: string) {
  const backend = createBackend(SERVER_BACKEND_BASE);
  return tool({
    description: "Consulta perfil agrícola e uso do solo de uma apólice: área declarada e estimada, cultura, zona climática, declive, vegetação e histórico de precipitação.",
    inputSchema: z.object({
      apoliceId: z.string().min(1).describe("Número ou identificador da apólice."),
    }),
    execute: withToolLogging("consultar_dados_agricolas", async ({ apoliceId }) => {
      try {
        const policies = await backend.get<Raw[]>("/admin/policies", token);
        const needle = apoliceId.trim().toLocaleLowerCase("pt-PT");
        const policy = policies.find((item) => item.id === apoliceId || item.policyNumber?.toLocaleLowerCase("pt-PT") === needle);
        if (!policy) return { error: "Não foi encontrada uma apólice com esse identificador." };
        const farmId = policy.farm?.id ?? policy.farmId;
        if (!farmId) return { error: "A apólice não tem uma exploração associada." };
        const [profile, landUse] = await Promise.all([
          backend.get<Raw>(`/admin/farm-profile?farm_id=${encodeURIComponent(farmId)}`, token),
          backend.get<Raw>(`/admin/land-use?farm_id=${encodeURIComponent(farmId)}`, token),
        ]);
        return {
          apolice: policy.policyNumber ?? policy.id,
          cliente: policy.user?.name ?? "Não indicado",
          municipio: policy.farm?.municipality ?? profile.municipality ?? null,
          areaDeclaradaHa: landUse.declaredAreaHa ?? policy.farm?.declaredAreaHa ?? null,
          areaEstimadaHa: landUse.ggpenEstimatedAreaHa ?? null,
          culturaDeclarada: policy.farm?.declaredCrop ?? null,
          culturaEstimada: landUse.ggpenCropType ?? null,
          avisos: landUse.warnings ?? [],
          perfil: {
            zonaClimatica: profile.climateZone ?? null, declivePct: profile.slopePct ?? null,
            nivelVegetacao: profile.ggpenNdviTier ?? null,
            historicoVegetacao: profile.vegetationHistory ?? [],
            historicoPrecipitacao: profile.rainfallHistory ?? [],
          },
        };
      } catch (error) { return { error: safeToolError(error) }; }
    }),
  });
}
