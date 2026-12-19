import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { createMcpHandler } from "mcp-handler";
import {
  executeSolicitarApolice,
  solicitarApoliceInputSchema,
} from "@/harness/tools/solicitar-apolice";
import { withToolLogging } from "@/harness/tools/shared";

const handler = createMcpHandler(async (server: McpServer) => {
  server.registerTool(
    "solicitar_apolice",
    {
      title: "Solicitar apólice",
      description:
        "Reutiliza o fluxo oficial de solicitação da Nossa Protecção Rural: valida BI/NIF no AngoFind, consulta os dados, recolhe telefone, exige confirmação explícita e envia SMS após o pedido ser aceite. Execute por etapas: primeiro action=consultar; depois action=enviar_pedido com telefone e confirmed=true apenas após consentimento explícito.",
      inputSchema: solicitarApoliceInputSchema.shape,
    },
    async (input) => {
      const result = await withToolLogging(
        "solicitar_apolice_mcp",
        executeSolicitarApolice,
      )(input);

      return {
        content: [
          {
            type: "text" as const,
            text:
              typeof result.message === "string"
                ? result.message
                : JSON.stringify(result),
          },
        ],
        structuredContent: result,
      };
    },
  );
});

export const POST = handler;
export const GET = handler;
