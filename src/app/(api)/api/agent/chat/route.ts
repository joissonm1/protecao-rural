import { GuardrailMiddleware } from "@/harness/middleware/GuardrailMiddleware";
import { RagMiddleware } from "@/harness/middleware/RagMiddleware";
import { solicitarApoliceTool } from "@/harness/tools/solicitar-apolice";
import { getModel } from "@/harness/util";
import { google } from "@ai-sdk/google";
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  stepCountIs,
  streamText,
  toUIMessageStream,
  wrapLanguageModel,
  type UIMessage,
} from "ai";


export const maxDuration = 60;

type ChatRequest = {
  id?: string;
  model?: string;
  messages?: UIMessage[];
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as ChatRequest;
    const messages = Array.isArray(body.messages) ? body.messages : [];

    if (messages.length === 0) {
      return Response.json({ error: "Envie pelo menos uma mensagem." }, { status: 400 });
    }

    const result = streamText({
      model: google("gemini-2.5-flash"),
      system: `És o assistente virtual da Nossa Protecção Rural. Responde sempre em português claro e simples.\n\nQuando o visitante quiser solicitar uma apólice, conduz o fluxo em etapas, inspirado no workflow USSD request-apolice:\n1. Pede o BI/NIF. Não peças outros dados antes de validar o documento.\n2. Depois de receber o BI/NIF, chama solicitar_apolice com identifier e action="consultar".\n3. Se o documento for encontrado, apresenta apenas o resumo seguro devolvido pela ferramenta e pede o número de telemóvel angolano para contacto.\n4. Com o telefone, apresenta um resumo do pedido e pede confirmação explícita.\n5. Só depois de o visitante confirmar claramente, chama solicitar_apolice com identifier, phoneNumber, action="enviar_pedido" e confirmed=true.\n6. Comunica exactamente o resultado devolvido pela ferramenta. Nunca digas que o pedido foi registado ou que o SMS foi enviado sem a ferramenta o confirmar.\n\nSe o visitante pedir para rever os dados, chama a ferramenta com action="ver_informacoes". Nunca inventes dados, coberturas, preços ou elegibilidade. Não reveles dados pessoais completos obtidos no AngoFind; usa apenas o resumo seguro devolvido pela ferramenta. Não solicites nem aceites confirmação implícita.`,
      messages: await convertToModelMessages(messages),
      tools: {
        solicitar_apolice: solicitarApoliceTool()
      },
      toolChoice: "auto",
      stopWhen: stepCountIs(5),
    });

    return createUIMessageStreamResponse({
      stream: toUIMessageStream({ stream: result.stream }),
    });
  } catch (error) {
    console.error("[chat] Falha ao processar pedido:", error);
    return Response.json(
      {
        error: "Não foi possível processar a mensagem.",
        ...(process.env.NODE_ENV === "development" && {
          details: error instanceof Error ? error.message : String(error),
        }),
      },
      { status: 500 },
    );
  }
}
