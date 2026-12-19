"use client";

import * as React from "react";
import Link from "next/link";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { ArrowRight, CloudRain, LoaderCircle, MessageCircleQuestion, Phone, RotateCcw, Send, Sprout, X } from "lucide-react";
import { Markdown } from "@/components/markdown";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller";
import { cn } from "@/lib/utils";

type ChatMessage = { id: string; role: "user" | "assistant" | "system"; parts: Array<{ type: string; text?: string }> };

/** Sugestões por sítio: no site para quem ainda não é cliente; na área do cliente para quem já tem conta. */
const SUGGESTIONS = {
  site: [
    { icon: Sprout, text: "Como funciona o seguro?" },
    { icon: CloudRain, text: "Quando é que recebo?" },
    { icon: Phone, text: "Posso aderir sem smartphone?" },
    { icon: MessageCircleQuestion, text: "Quero pedir uma apólice" },
  ],
  cliente: [
    { icon: CloudRain, text: "Como sei quanto choveu na minha zona?" },
    { icon: Sprout, text: "Quando é que recebo?" },
    { icon: MessageCircleQuestion, text: "E se chover na zona mas não na minha lavra?" },
    { icon: Phone, text: "Como uso o *123#?" },
  ],
} as const;

/** Passos que aparecem depois de cada resposta: levam a fazer, não só a ler. */
const NEXT = {
  site: [
    { href: "/#topo", label: "Simular agora" },
    { href: "/ussd", label: "Experimentar o *123#" },
  ],
  cliente: [
    { href: "/simular", label: "Simular" },
    { href: "/apolices", label: "Ver a minha apólice" },
  ],
} as const;

/**
 * Assistente da Protecção Rural (decisão 168): o mesmo painel no site e na área do cliente. Abre com uma entrada
 * curta a partir do botão, mensagens a aparecer, sugestões, passos seguintes, nova conversa e Esc para fechar.
 * Movimento ≤ 0,25 s, desligado com prefers-reduced-motion. A IA só informa: não decide nem muda valores.
 */
export function Assistant({ context = "site" }: { context?: "site" | "cliente" }) {
  const [open, setOpen] = React.useState(false);
  const [draft, setDraft] = React.useState("");
  const input = React.useRef<HTMLTextAreaElement>(null);
  const launcher = React.useRef<HTMLButtonElement>(null);
  const transport = React.useMemo(() => new DefaultChatTransport({ api: "/api/agent/chat" }), []);
  const { messages, sendMessage, status, error, regenerate, setMessages, stop, clearError } = useChat({ transport });
  const busy = status === "submitted" || status === "streaming";
  const list = messages as ChatMessage[];
  const last = list.at(-1);

  React.useEffect(() => {
    if (!open) return;
    input.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        launcher.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function send(value = draft) {
    const text = value.trim();
    if (!text || busy) return;
    void sendMessage({ text });
    setDraft("");
    if (input.current) input.current.style.height = "";
  }

  function reset() {
    stop();
    clearError();
    setMessages([]);
    setDraft("");
    input.current?.focus();
  }

  return (
    <div className="fixed bottom-5 right-5 z-[90] flex flex-col items-end font-sans sm:bottom-7 sm:right-7">
      {open ? (
        <section
          role="dialog"
          aria-label="Assistente da Protecção Rural"
          className="assistant-pop mb-3 flex h-[min(640px,calc(100dvh-112px))] w-[min(400px,calc(100vw-32px))] flex-col overflow-hidden rounded-[20px] bg-white text-text shadow-[0_28px_70px_-24px_rgba(12,31,58,.55)] ring-1 ring-primary-deep/10"
        >
          <header className="flex items-center gap-3 bg-primary-deep px-4 py-3.5 text-white">
            <span className="flex size-10 items-center justify-center rounded-control bg-accent text-primary-deep" aria-hidden>
              <Sprout className="size-5" strokeWidth={1.75} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-display text-[15px] font-bold leading-tight">Assistente Protecção Rural</p>
              <p className="text-xs text-text-on-dark">NOSSA Seguros · responde em segundos</p>
            </div>
            {list.length ? (
              <button type="button" onClick={reset} aria-label="Nova conversa" title="Nova conversa" className="flex size-10 items-center justify-center rounded-control text-white/85 transition-colors hover:bg-white/10 hover:text-white">
                <RotateCcw className="size-[18px]" />
              </button>
            ) : null}
            <button type="button" onClick={() => setOpen(false)} aria-label="Fechar assistente" className="flex size-10 items-center justify-center rounded-control text-white/85 transition-colors hover:bg-white/10 hover:text-white">
              <X className="size-5" />
            </button>
          </header>

          <MessageScrollerProvider>
            <MessageScroller className="min-h-0 flex-1 bg-bg">
              <MessageScrollerViewport className="px-3 py-4 sm:px-4">
                <MessageScrollerContent className="gap-3" aria-live="polite">
                  <MessageScrollerItem>
                    <Bubble from="assistant">
                      Olá! Sou o assistente da Protecção Rural. Pergunte-me como funciona o seguro, quando recebe ou como aderir.
                    </Bubble>
                  </MessageScrollerItem>

                  {list.length === 0 ? (
                    <MessageScrollerItem className="assistant-in" style={{ animationDelay: "120ms" }}>
                      <p className="mb-2 mt-1 px-1 text-xs font-semibold uppercase tracking-[.08em] text-text-2">Sugestões</p>
                      <div className="grid gap-2">
                        {SUGGESTIONS[context].map(({ icon: Icon, text }) => (
                          <button
                            key={text}
                            type="button"
                            disabled={busy}
                            onClick={() => send(text)}
                            className="group flex min-h-12 items-center gap-3 rounded-control border border-border bg-white px-3 text-left text-sm font-medium text-text transition-[border-color,transform,background-color] duration-200 hover:-translate-y-px hover:border-primary hover:bg-primary-tint/50 active:translate-y-0 disabled:opacity-50 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                          >
                            <Icon className="size-[18px] shrink-0 text-primary" strokeWidth={1.75} aria-hidden />
                            <span className="flex-1">{text}</span>
                            <ArrowRight className="size-4 text-text-2 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
                          </button>
                        ))}
                      </div>
                    </MessageScrollerItem>
                  ) : (
                    list.map((m) => {
                      const text = m.parts.filter((p) => p.type === "text").map((p) => p.text ?? "").join("\n");
                      if (!text) return null;
                      return (
                        <MessageScrollerItem key={m.id} className="assistant-in">
                          <Bubble from={m.role === "user" ? "user" : "assistant"}>
                            <Markdown className="[&_p]:text-sm [&_p]:leading-6 [&_pre]:max-w-full">{text}</Markdown>
                          </Bubble>
                        </MessageScrollerItem>
                      );
                    })
                  )}

                  {busy && last?.role !== "assistant" ? (
                    <MessageScrollerItem className="assistant-in">
                      <div className="flex items-center gap-2 pl-10 text-xs text-text-2">
                        <LoaderCircle className="size-3.5 animate-spin motion-reduce:animate-none" aria-hidden /> A escrever…
                      </div>
                    </MessageScrollerItem>
                  ) : null}

                  {!busy && last?.role === "assistant" && !error ? (
                    <MessageScrollerItem className="assistant-in">
                      <div className="flex flex-wrap gap-2 pl-10">
                        {NEXT[context].map((n) => (
                          <Link
                            key={n.href}
                            href={n.href}
                            onClick={() => setOpen(false)}
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-control border border-primary/30 bg-white px-3 text-xs font-semibold text-primary transition-colors hover:border-primary hover:bg-primary-tint"
                          >
                            {n.label} <ArrowRight className="size-3.5" aria-hidden />
                          </Link>
                        ))}
                      </div>
                    </MessageScrollerItem>
                  ) : null}

                  {error ? (
                    <MessageScrollerItem className="assistant-in">
                      <div role="alert" className="flex items-center gap-3 rounded-control bg-error-bg px-3 py-2.5 text-sm text-error-fg">
                        <span className="flex-1">Não foi possível responder agora.</span>
                        <button type="button" onClick={() => { clearError(); void regenerate(); }} className="font-semibold underline underline-offset-4">
                          Tentar de novo
                        </button>
                      </div>
                    </MessageScrollerItem>
                  ) : null}
                </MessageScrollerContent>
              </MessageScrollerViewport>
              <MessageScrollerButton direction="end" className="bottom-3 size-8 rounded-full shadow-sm" />
            </MessageScroller>
          </MessageScrollerProvider>

          <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex items-end gap-2 border-t border-border bg-white p-3">
            <textarea
              ref={input}
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                e.target.style.height = "";
                e.target.style.height = `${Math.min(e.target.scrollHeight, 112)}px`;
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              placeholder="Escreva a sua pergunta…"
              rows={1}
              aria-label="Escreva a sua pergunta"
              className="max-h-28 min-h-11 flex-1 resize-none rounded-control border border-border bg-bg px-3 py-[11px] text-sm outline-none transition-colors placeholder:text-text-2 focus-visible:border-primary focus-visible:bg-white"
            />
            <button
              type="submit"
              disabled={!draft.trim() || busy}
              aria-label="Enviar pergunta"
              className="flex size-11 shrink-0 items-center justify-center rounded-control bg-primary text-white transition-[background-color,transform] duration-200 hover:bg-primary-hover active:scale-95 disabled:cursor-not-allowed disabled:bg-border disabled:text-text-2 motion-reduce:active:scale-100"
            >
              <Send className="size-4" />
            </button>
          </form>
          <p className="bg-white px-3 pb-2.5 text-center text-[11px] text-text-2">Informação orientativa. Os valores certos estão no simulador e na sua apólice.</p>
        </section>
      ) : null}

      <button
        ref={launcher}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Fechar assistente" : "Abrir assistente"}
        aria-expanded={open}
        className="group flex h-14 items-center gap-2 rounded-[18px] bg-primary-deep pl-4 pr-5 text-white shadow-[0_16px_36px_-14px_rgba(12,31,58,.7)] ring-1 ring-white/20 transition-[transform,background-color] duration-200 hover:-translate-y-0.5 hover:bg-primary-ink active:translate-y-0 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
      >
        <span className="flex size-8 items-center justify-center rounded-[10px] bg-accent text-primary-deep" aria-hidden>
          {open ? <X className="size-4" /> : <MessageCircleQuestion className="size-[18px]" strokeWidth={1.75} />}
        </span>
        <span className="text-sm font-semibold">{open ? "Fechar" : "Perguntar"}</span>
      </button>
    </div>
  );
}

function Bubble({ from, children }: { from: "user" | "assistant"; children: React.ReactNode }) {
  const user = from === "user";
  return (
    <div className={cn("flex items-end gap-2", user ? "justify-end" : "justify-start")}>
      {user ? null : (
        <span className="mb-0.5 flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-primary-deep text-accent" aria-hidden>
          <Sprout className="size-4" strokeWidth={1.75} />
        </span>
      )}
      <div
        className={cn(
          "min-w-0 max-w-[84%] break-words rounded-[16px] px-3.5 py-2.5 text-sm leading-6",
          user
            ? "rounded-br-[6px] bg-primary-deep text-white [&_code]:bg-white/15 [&_p]:text-white"
            : "rounded-bl-[6px] bg-white text-text shadow-[0_1px_0_rgba(20,48,87,.06)] ring-1 ring-border [&_code]:bg-bg [&_p]:text-text",
        )}
      >
        {children}
      </div>
    </div>
  );
}
