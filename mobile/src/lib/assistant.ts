import { fetch } from "expo/fetch";
import { SITE_URL } from "@/api/config";

export type ChatTurn = { id: string; role: "user" | "assistant"; text: string };

/**
 * Assistente na app (decisão 168): a mesma rota da web (`/api/agent/chat`, AI SDK UI message stream em SSE).
 * Lê o stream à medida que chega (`expo/fetch`) e chama `onDelta` com o texto acumulado.
 */
export async function askAssistant(history: ChatTurn[], onDelta: (text: string) => void, signal?: AbortSignal): Promise<string> {
  const res = await fetch(`${SITE_URL}/api/agent/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messages: history.map((m) => ({ id: m.id, role: m.role, parts: [{ type: "text", text: m.text }] })),
    }),
    signal,
  });
  if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;
      const data = line.slice(6).trim();
      if (data === "[DONE]") continue;
      let ev: { type: string; delta?: string; errorText?: string };
      try {
        ev = JSON.parse(data);
      } catch {
        continue; // linha partida ou desconhecida: ignora
      }
      if (ev.type === "text-delta" && ev.delta) {
        text += ev.delta;
        onDelta(text);
      } else if (ev.type === "error") {
        throw new Error(ev.errorText ?? "erro do assistente");
      }
    }
  }
  if (!text.trim()) throw new Error("sem resposta");
  return text;
}
