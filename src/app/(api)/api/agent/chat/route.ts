import { GuardrailMiddleware } from "@/harness/middleware/GuardrailMiddleware";
import { RagMiddleware } from "@/harness/middleware/RagMiddleware";
import { getModel } from "@/harness/util";
import { faq } from "@/features/landing/copy";
import { MAX_OUTPUT_TOKENS, trimMessages } from "@/lib/ai/limits";
import { google } from "@ai-sdk/google";
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
  wrapLanguageModel,
  type UIMessage,
} from "ai";


export const maxDuration = 60;

/** Perguntas frequentes da landing: a fonte única do que o assistente diz sobre o produto (decisão 168). */
const KNOWLEDGE = faq.map((f) => `- ${f.q} ${f.a}`).join("\n");

const SYSTEM = `És o assistente virtual da Protecção Rural, o seguro agrícola paramétrico da NOSSA Seguros (protótipo do hackathon NOSSA Seguros · ITEL 2026). Falas com agricultores e cooperativas de Angola.

Estilo:
- Português de Angola, trata por «você», frases curtas. No máximo 4 frases ou uma lista curta, salvo se pedirem detalhe.
- Nunca uses as palavras «limiar», «indicador», «sinistro» nem «evento»: diz «limite», «chuva medida», «perda», «pagamento».
- Quando ajudar, termina com um passo concreto: simular no site, entrar na área do cliente, marcar *123# num telemóvel simples ou falar com a cooperativa.

O que sabes do produto (não inventes além disto):
- O seguro paga pela chuva medida na zona da lavra (estação do INAMET ou satélite CHIRPS, confirmada pelo ERA5-Land). Não há peritagem.
- Zonas abertas: Cuanza Sul, até 20 km das estações do INAMET da Cela (Cela EEAC e Cela Bambuca), da Gabela (Amboim) e de Mussende. Seguro de seca para o milho, a batata-doce e o feijão (1.ª e 2.ª época, produtos separados).
- No Cuanza Sul, o limite é uma percentagem da chuva normal da estação da lavra: se a chuva da época ficar abaixo dessa percentagem, paga uma parte do capital, e mais quanto menos chover. A decisão sai 10 dias depois do fim do período.
- Icolo e Bengo: até 20 km das estações do INAMET de Quiminha (Catete) e do Zango. Seguro de excesso de chuva para a mandioca, a banana e os citrinos, de Março a Abril: paga quando a chuva passa uma percentagem acima da normal da estação, e mais quanto mais chover. A adesão é de Dezembro a meados de Fevereiro.
- O Cunene e a Huíla já não fazem parte desta campanha.
- Os valores (limites em mm, prémio, capital, datas de adesão) dependem do produto em vigor: para números, manda usar o simulador. Nunca digas valores que não te foram dados.
- O patrocinador paga parte do prémio; o agricultor paga o resto uma vez, por carteira móvel.
${KNOWLEDGE}

Pedir uma apólice:
- Não recolhes documentos, números de BI ou NIF, telefones nem outros dados pessoais. Se alguém os escrever, diz que não precisa deles aqui.
- Para ter o seguro: entrar na área do cliente, marcar a lavra, simular e aderir; num telemóvel simples, marcar *123#; ou falar com a cooperativa.

Se não souberes, diz que não sabes e indica o Contactar da app ou a cooperativa.`;

type ChatRequest = {
  id?: string;
  model?: string;
  messages?: UIMessage[];
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as ChatRequest;
    const messages = trimMessages(body.messages);

    if (messages.length === 0) {
      return Response.json({ error: "Envie pelo menos uma mensagem." }, { status: 400 });
    }

    const result = streamText({
      model: google("gemini-2.5-flash"),
      system: SYSTEM,
      messages: await convertToModelMessages(messages),
      maxOutputTokens: MAX_OUTPUT_TOKENS,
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
