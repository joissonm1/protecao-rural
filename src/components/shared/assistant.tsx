"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { MessageCircleQuestion, X } from "lucide-react";

/** O painel (AI SDK, zod, markdown) só se descarrega quando é preciso (decisão 171). */
const loadPanel = () => import("./assistant-panel");
const AssistantPanel = dynamic(loadPanel, { ssr: false });

/** Botão «Perguntar» e painel do assistente (decisão 168), na landing e na área do cliente. */
export function Assistant({ context = "site" }: { context?: "site" | "cliente" }) {
  const [open, setOpen] = React.useState(false);
  // Depois da primeira abertura o painel fica montado (escondido ao fechar) para manter a conversa.
  const [mounted, setMounted] = React.useState(false);
  const launcher = React.useRef<HTMLButtonElement>(null);

  return (
    <div className="fixed bottom-5 right-5 z-[90] flex flex-col items-end font-sans sm:bottom-7 sm:right-7">
      {mounted ? <AssistantPanel context={context} open={open} onClose={() => setOpen(false)} launcher={launcher} /> : null}

      <button
        ref={launcher}
        type="button"
        // Começa a descarregar o painel quando o rato ou o foco chegam ao botão.
        onPointerEnter={() => void loadPanel()}
        onFocus={() => void loadPanel()}
        onClick={() => {
          setMounted(true);
          setOpen((v) => !v);
        }}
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
