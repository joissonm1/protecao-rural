"use client";

import * as React from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { Bot, LoaderCircle, MessageCircle, Send, X } from "lucide-react";
import { Markdown } from "@/components/markdown";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller";

type ChatMessage = {
  id: string;
  role: "user" | "assistant" | "system";
  parts: Array<{ type: string; text?: string }>;
};

export function LandingAssistant() {
  const [open, setOpen] = React.useState(false);
  const [draft, setDraft] = React.useState("");
  const transport = React.useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/agent/chat",
        headers: () => {
          const headers: Record<string, string> = {};
          return headers;
        },
      }),
    [],
  );
  const { messages, sendMessage, status, error } = useChat({ transport });
  const busy = status === "submitted" || status === "streaming";

  function send(value = draft) {
    const text = value.trim();
    if (!text || busy) return;
    void sendMessage({ text });
    setDraft("");
  }

  return (
    <div className="fixed bottom-5 right-5 z-[90] font-sans sm:bottom-7 sm:right-7">
      {open ? (
        <section
          aria-label="Assistente Nossa Protecção Rural"
          className="mb-3 flex h-[min(680px,calc(100dvh-112px))] w-[min(390px,calc(100vw-32px))] flex-col overflow-hidden rounded-2xl border border-[#d5dee8] bg-white text-[#1f3047] shadow-[0_12px_40px_rgba(0,20,50,0.28)]"
        >
          <header className="flex items-center gap-3 bg-[#003573] px-4 py-3 text-white">
            <span className="flex size-10 items-center justify-center rounded-xl bg-white/15"><Bot className="size-5" /></span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">Assistente Nossa</p>
              <p className="text-xs text-white/80">Protecção Rural · Estamos aqui para ajudar</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Fechar chat" className="rounded-lg p-2 hover:bg-white/10"><X className="size-5" /></button>
          </header>

          <MessageScrollerProvider>
            <MessageScroller className="min-h-0 flex-1 bg-[#f8fafc]">
              <MessageScrollerViewport className="px-3 py-4 sm:px-4">
                <MessageScrollerContent className="gap-3">
                  {messages.length === 0 ? (
                    <MessageScrollerItem className="my-auto flex min-h-full flex-col items-center justify-center px-3 py-6 text-center">
                      <span className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-[#dbe7f6] text-[#003573]"><MessageCircle className="size-6" /></span>
                      <h2 className="font-semibold text-[#1f3047]">Como podemos ajudar?</h2>
                      <p className="mt-1 text-sm leading-relaxed text-[#5b6676]">Esclareça dúvidas sobre o seguro agrícola ou peça ajuda para iniciar uma adesão.</p>
                      <div className="mt-5 grid w-full gap-2">
                        {["Como funciona a Protecção Rural?", "Quero solicitar uma apólice"].map((suggestion) => (
                          <button key={suggestion} type="button" disabled={busy} onClick={() => send(suggestion)} className="rounded-xl border border-[#d5dee8] bg-white px-3 py-2.5 text-left text-sm text-[#1f3047] transition-colors hover:border-[#003573]/40 hover:bg-[#003573]/5 disabled:opacity-50">{suggestion}</button>
                        ))}
                      </div>
                    </MessageScrollerItem>
                  ) : (
                    (messages as ChatMessage[]).map((message) => {
                      const text = message.parts.filter((part) => part.type === "text").map((part) => part.text ?? "").join("\n");
                      if (!text) return null;
                      const user = message.role === "user";
                      return (
                        <MessageScrollerItem key={message.id}>
                          <div className={`flex ${user ? "justify-end" : "justify-start"}`}>
                            <div className={`max-w-[90%] min-w-0 break-words rounded-2xl px-3.5 py-2.5 ${user ? "rounded-br-md bg-[#003573] text-white [&_p]:text-white [&_code]:bg-white/15" : "rounded-bl-md border border-[#d5dee8] bg-white text-[#1f3047] [&_p]:text-[#1f3047] [&_code]:bg-[#eef2f7]"}`}>
                              <Markdown className="[&_p]:text-sm [&_p]:leading-6 [&_p]:sm:text-sm [&_pre]:max-w-full" >{text}</Markdown>
                            </div>
                          </div>
                        </MessageScrollerItem>
                      );
                    })
                  )}
                  {busy && <MessageScrollerItem><div className="flex items-center gap-2 self-start rounded-xl border border-[#d5dee8] bg-white px-3 py-2 text-xs text-[#5b6676]"><LoaderCircle className="size-3.5 animate-spin" />A preparar resposta...</div></MessageScrollerItem>}
                  {error && <MessageScrollerItem><p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">Não foi possível enviar a mensagem. Tente novamente.</p></MessageScrollerItem>}
                </MessageScrollerContent>
              </MessageScrollerViewport>
              <MessageScrollerButton direction="end" className="bottom-3 size-8 rounded-full shadow-sm" />
            </MessageScroller>
          </MessageScrollerProvider>

          <form onSubmit={(event) => { event.preventDefault(); send(); }} className="flex items-end gap-2 border-t border-[#d5dee8] bg-white p-3">
            <textarea value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); send(); } }} placeholder="Escreva a sua mensagem..." rows={1} disabled={busy} aria-label="Escreva a sua mensagem" className="max-h-28 min-h-11 flex-1 resize-none rounded-xl border border-input bg-background px-3 py-3 text-sm outline-none placeholder:text-[#5b6676] focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/15 disabled:opacity-60" />
            <button type="submit" disabled={!draft.trim() || busy} aria-label="Enviar mensagem" className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#003573] text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"><Send className="size-4" /></button>
          </form>
          <p className="border-t border-border bg-background px-3 pb-2 text-center text-[10px] text-[#5b6676]">Assistente virtual · Informação orientativa, não é confirmação de contratação.</p>
        </section>
      ) : null}
      <button type="button" onClick={() => setOpen((value) => !value)} aria-label={open ? "Fechar assistente" : "Abrir assistente"} aria-expanded={open} className="ml-auto flex size-14 items-center justify-center rounded-full bg-[#003573] text-white shadow-lg ring-4 ring-white transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30">
        {open ? <X className="size-6" /> : <MessageCircle className="size-6" />}
      </button>
    </div>
  );
}
