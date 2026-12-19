import { tool } from "ai";
import { z } from "zod";
import { createBackend } from "@/lib/api/gateway/http";
import { SERVER_BACKEND_BASE } from "@/lib/api/config";
import { withToolLogging, safeToolError, type Raw } from "./shared";

export function createPoliciesTool(token: string) {
  const backend = createBackend(SERVER_BACKEND_BASE);
  return tool({
    description: "Pesquisa apólices por número, identificador, nome do cliente, estado ou município. Não devolve documentos de identificação nem credenciais.",
    inputSchema: z.object({
      pesquisa: z.string().optional().describe("Número da apólice ou nome do cliente."),
      estado: z.string().optional().describe("Estado exacto da apólice."),
      municipio: z.string().optional().describe("Município da exploração."),
      pagina: z.number().int().min(1).max(50).optional().default(1),
    }),
    execute: withToolLogging("pesquisar_apolices", async ({ pesquisa, estado, municipio, pagina }) => {
      try {
        const rows = await backend.get<Raw[]>("/admin/policies", token);
        const needle = pesquisa?.trim().toLocaleLowerCase("pt-PT");
        const filtered = rows.filter((item) =>
          (!estado || item.status === estado) &&
          (!municipio || item.farm?.municipality === municipio) &&
          (!needle || `${item.policyNumber ?? ""} ${item.user?.name ?? ""} ${item.id}`.toLocaleLowerCase("pt-PT").includes(needle))
        );
        const page = pagina ?? 1;
        return {
          total: filtered.length,
          pagina: page,
          resultados: filtered.slice((page - 1) * 10, page * 10).map((item) => ({
            numero: item.policyNumber ?? item.id,
            cliente: item.user?.name ?? "Não indicado",
            municipio: item.farm?.municipality ?? "Não indicado",
            cultura: item.farm?.declaredCrop ?? "Não indicado",
            estado: item.status,
            capitalKz: item.capitalKz,
            premioClienteKz: item.farmerShareKz,
            dataEmissao: item.issuedAt ?? null,
            epoca: item.season ?? null,
          })),
        };
      } catch (error) { return { error: safeToolError(error) }; }
    }),
  });
}
