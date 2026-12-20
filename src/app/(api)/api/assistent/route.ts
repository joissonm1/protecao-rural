import { GuardrailMiddleware } from "@/harness/middleware/GuardrailMiddleware";
import { RagMiddleware } from "@/harness/middleware/RagMiddleware";
import { myIntegration } from "@/harness/MyIntegration";
import { getModel } from "@/harness/util";
import { createInsuranceTools } from "../../../../harness/tools";
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  stepCountIs,
  streamText,
  toUIMessageStream,
  wrapLanguageModel,
  type UIMessage,
} from "ai";
import { systemPrompt } from "@/harness/system";
import { MAX_OUTPUT_TOKENS, trimMessages } from "@/lib/ai/limits";

/**
 * Só o Gestor e o Operador usam este assistente (decisão 179): o token é confirmado no backend (`GET /me`)
 * antes de gastar a quota do modelo. Um texto qualquer no cabeçalho deixou de chegar.
 */
async function staffRole(token: string): Promise<string | null> {
  const base = (process.env.BACKEND_URL || "http://localhost:4000").replace(/\/$/, "");
  try {
    const res = await fetch(`${base}/api/v1/me`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
    if (!res.ok) return null;
    const me = (await res.json()) as { role?: string };
    return me.role === "MANAGER" || me.role === "OPERATOR" ? me.role : null;
  } catch {
    return null;
  }
}

export const maxDuration = 60;

type ChatRequest = {
  id?: string;
  model?: string;
  messages?: UIMessage[];
};

const wrappedLanguageModel = (model: string) =>
  wrapLanguageModel({
    model: getModel(model),
    middleware: [RagMiddleware, GuardrailMiddleware],
  });

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as ChatRequest;
    const messages = trimMessages(body.messages);
    const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim() ?? "";

    if (messages.length === 0) {
      return Response.json({ error: "Envie pelo menos uma mensagem." }, { status: 400 });
    }

    if (!token) {
      return Response.json({ error: "Inicie sessão para utilizar o assistente." }, { status: 401 });
    }
    if (!(await staffRole(token))) {
      return Response.json({ error: "Só o Gestor e o Operador podem usar este assistente." }, { status: 403 });
    }

    const result = streamText({
      model: wrappedLanguageModel(body.model || ""),
      system: systemPrompt,
      messages: await convertToModelMessages(messages),
      telemetry: {
        isEnabled: false,
        functionId: "nossa-seguros-chat",
        integrations: [myIntegration()],
      },
      tools: createInsuranceTools(token),
      toolChoice: "auto",
      stopWhen: stepCountIs(5),
      maxOutputTokens: MAX_OUTPUT_TOKENS,
      onError: ({ error }) => {
        console.error("[chat] Erro durante a geração:", error);
      },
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
