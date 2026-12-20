import type { UIMessage } from "ai";

/**
 * Limites das rotas do assistente (decisão 179). As rotas são públicas (a do cliente) ou só precisam de sessão
 * (a do Gestor): sem limites, qualquer pessoa gastava a quota do modelo com conversas enormes.
 */
export const MAX_MESSAGES = 20;
export const MAX_CHARS = 2000;
export const MAX_OUTPUT_TOKENS = 1200;

/** Fica com as últimas mensagens e corta o texto de cada uma; aceita só os papéis de utilizador e assistente. */
export function trimMessages(messages: unknown): UIMessage[] {
  if (!Array.isArray(messages)) return [];
  return messages
    .filter((m): m is UIMessage => !!m && typeof m === "object" && (m.role === "user" || m.role === "assistant") && Array.isArray(m.parts))
    .slice(-MAX_MESSAGES)
    .map((m) => ({
      ...m,
      parts: m.parts
        .filter((p) => p.type === "text")
        .map((p) => ({ type: "text" as const, text: String((p as { text?: unknown }).text ?? "").slice(0, MAX_CHARS) })),
    }));
}
