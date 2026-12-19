"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type * as React from "react";
import { Delete, Phone, PhoneOff, Send } from "lucide-react";
import { useUssdSession } from "@/lib/api";
import { cn } from "@/lib/utils";
import {
  USSD_KEYS,
  USSD_SERVICE_CODE,
  USSD_SESSION_SEC,
  isServiceCode,
  isUssdKey,
  nextText,
  onlyUssdKeys,
  onlyUssdReply,
  parseUssd,
  secondsLeft,
} from "./ussd-model";

type Status = "idle" | "active" | "ended" | "expired" | "cancelled" | "error";

interface PhoneState {
  status: Status;
  sessionId: string | null;
  /** Texto acumulado enviado ao agregador ("", "1", "1*2"…). */
  text: string;
  /** Ecrã actual, já sem CON/END (≤ 160 caracteres). */
  screen: string;
  /** O que está a ser marcado. */
  typed: string;
  /** `typed` foi preenchido pelo telefone (*123#): a primeira tecla substitui-o. */
  prefilled: boolean;
  startedAt: number | null;
}

/* Ecrãs locais do telefone (fora da sessão): como num telefone simples, sem acentos. */
const LOCAL = {
  idle: `Marque ${USSD_SERVICE_CODE}\ne prima Ligar.`,
  unknown: `Codigo desconhecido.\nMarque ${USSD_SERVICE_CODE}.`,
  expired: `Sessao expirada.\nMarque ${USSD_SERVICE_CODE} de novo.`,
  cancelled: `Sessao cancelada.\nMarque ${USSD_SERVICE_CODE} de novo.`,
  error: "Falha de rede.\nTente de novo.",
};

const STATUS_LABEL: Record<Status, string> = {
  idle: "Pronto",
  active: "Em sessão",
  ended: "Sessão terminada",
  expired: "Sessão expirada",
  cancelled: "Sessão cancelada",
  error: "Sem ligação",
};

const MAX_TYPED = 24;

const initial: PhoneState = {
  status: "idle",
  sessionId: null,
  text: "",
  screen: LOCAL.idle,
  typed: USSD_SERVICE_CODE,
  prefilled: true,
  startedAt: null,
};

/** Fora de sessão: telefone pronto a marcar de novo, com o código já escrito. */
const closed = (status: Exclude<Status, "active">, screen: string): Partial<PhoneState> => ({
  status,
  sessionId: null,
  screen,
  typed: USSD_SERVICE_CODE,
  prefilled: true,
  startedAt: null,
});

/**
 * Telefone simples com USSD (skill §6 e §9): ecrã monocromático, teclado numérico, contador de 180 s.
 * Teclado físico só dentro do telefone: algarismos, * e #, Enter (Ligar/Enviar), Backspace (Apagar), Escape (Cancelar).
 */
export function UssdPhone({ phone }: { phone: string }) {
  const ussd = useUssdSession();
  const [st, setSt] = useState<PhoneState>(initial);
  const [now, setNow] = useState(() => Date.now());
  const sidRef = useRef<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const patch = useCallback((p: Partial<PhoneState>) => setSt((s) => ({ ...s, ...p })), []);
  const inSession = st.status === "active";
  const pending = ussd.isPending;
  const left = st.startedAt === null ? USSD_SESSION_SEC : secondsLeft(st.startedAt, now);

  /* Contador da sessão: a 0 s a sessão expira, como no USSD real. */
  useEffect(() => {
    if (st.status !== "active" || st.startedAt === null) return;
    const started = st.startedAt;
    const id = window.setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (secondsLeft(started, t) === 0) {
        sidRef.current = null;
        setSt((s) => ({ ...s, ...closed("expired", LOCAL.expired) }));
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [st.status, st.startedAt]);

  const send = (sessionId: string, text: string) => {
    ussd.mutate(
      { sessionId, phoneNumber: `+244${phone}`, serviceCode: USSD_SERVICE_CODE, text },
      {
        onSuccess: (raw) => {
          if (sidRef.current !== sessionId) return; // cancelada ou expirada entretanto
          const r = parseUssd(raw);
          if (r.more) patch({ screen: r.body });
          else {
            sidRef.current = null;
            patch({ ...closed("ended", r.body) });
          }
        },
        onError: () => {
          if (sidRef.current !== sessionId) return;
          sidRef.current = null;
          patch({ ...closed("error", LOCAL.error) });
        },
      },
    );
  };

  const dial = () => {
    if (!isServiceCode(st.typed)) {
      patch({ ...closed("idle", LOCAL.unknown) });
      return;
    }
    const sessionId = crypto.randomUUID();
    const t = Date.now();
    sidRef.current = sessionId;
    setNow(t);
    patch({ status: "active", sessionId, text: "", typed: "", prefilled: false, startedAt: t, screen: "A ligar..." });
    send(sessionId, "");
  };

  const reply = () => {
    if (!st.sessionId || pending || st.typed === "") return;
    const text = nextText(st.text, st.typed);
    patch({ text, typed: "" });
    send(st.sessionId, text);
  };

  const primary = () => (inSession ? reply() : dial());

  const cancel = () => {
    if (inSession) {
      sidRef.current = null;
      patch({ ...closed("cancelled", LOCAL.cancelled) });
    } else patch({ typed: "", prefilled: false });
  };

  const press = (k: string) =>
    setSt((s) => ({ ...s, typed: (s.prefilled ? k : s.typed + k).slice(0, MAX_TYPED), prefilled: false }));
  const backspace = () => setSt((s) => ({ ...s, typed: s.prefilled ? "" : s.typed.slice(0, -1), prefilled: false }));

  const onKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const target = e.target as HTMLElement;
    const inInput = target === inputRef.current;
    if (e.key === "Enter") {
      if (target.tagName === "BUTTON") return; // o botão focado trata o Enter
      e.preventDefault();
      primary();
    } else if (e.key === "Escape") {
      e.preventDefault();
      cancel();
    } else if (!inInput && isUssdKey(e.key)) {
      e.preventDefault();
      press(e.key);
    } else if (!inInput && e.key === "Backspace") {
      e.preventDefault();
      backspace();
    }
  };

  const timer = inSession ? `${left}s` : "--";
  const primaryLabel = inSession ? "Enviar" : "Ligar";

  return (
    <section aria-label="Telefone simulado" onKeyDown={onKeyDown} className="flex w-full max-w-[360px] flex-col gap-3.5">
      <div className="flex flex-col gap-4 rounded-[36px] bg-text px-4 pt-5 pb-6 shadow-overlay sm:px-[18px]">
        {/* Ecrã monocromático */}
        <div
          tabIndex={0}
          aria-label="Ecrã do telefone. Pode marcar com o teclado."
          className="flex h-[260px] flex-col rounded-control bg-success-bg p-3.5 font-mono text-body leading-[1.35] text-success-fg focus-visible:outline-accent"
        >
          <div className="flex justify-between text-[11px] opacity-80">
            <span>Unitel</span>
            <span className="tabular" aria-label={inSession ? `Tempo restante: ${left} segundos` : "Sem sessão"}>
              Sessao {timer}
            </span>
          </div>
          <div aria-live="polite" aria-atomic="true" className="mt-2 flex-1 overflow-hidden break-words whitespace-pre-line">
            {pending && inSession ? (st.text === "" ? "A ligar..." : "A enviar...") : st.screen}
          </div>
          <div className="flex justify-between gap-2 border-t border-success/40 pt-1.5 text-[11px]">
            <span className="truncate">&gt; {st.typed}</span>
            <span role="status" className="shrink-0 font-sans font-semibold">
              {STATUS_LABEL[st.status]}
            </span>
          </div>
        </div>

        {/* Linha de marcação / resposta */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="ussd-typed" className="text-small font-semibold text-white">
            {inSession ? "Resposta" : "Número a marcar"}
          </label>
          <div className="flex gap-2">
            <input
              ref={inputRef}
              id="ussd-typed"
              value={st.typed}
              onChange={(e) =>
                patch({ typed: (st.status === "active" ? onlyUssdReply : onlyUssdKeys)(e.target.value).slice(0, MAX_TYPED), prefilled: false })
              }
              onFocus={(e) => e.currentTarget.select()}
              inputMode={st.status === "active" ? "text" : "tel"}
              autoComplete="off"
              spellCheck={false}
              className="h-12 min-w-0 flex-1 rounded-control border border-text-3 bg-surface px-3.5 font-mono text-lg text-text focus-visible:outline-accent"
            />
            <button
              type="button"
              onClick={backspace}
              aria-label="Apagar"
              className="flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-control bg-text-nav text-white hover:bg-text-2 focus-visible:outline-accent"
            >
              <Delete className="size-5" aria-hidden />
            </button>
          </div>
        </div>

        {/* Teclado numérico */}
        <div className="grid grid-cols-3 gap-2.5">
          {USSD_KEYS.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => press(k)}
              aria-label={`Tecla ${k}`}
              className="h-13 cursor-pointer rounded-[14px] bg-text-nav text-[22px] font-semibold text-white hover:bg-text-2 focus-visible:outline-accent active:bg-text-2"
            >
              {k}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={cancel}
            className="flex h-13 cursor-pointer items-center justify-center gap-2 rounded-[14px] bg-error text-body font-bold text-white focus-visible:outline-accent"
          >
            <PhoneOff className="size-4" aria-hidden />
            Cancelar
          </button>
          <button
            type="button"
            onClick={primary}
            disabled={pending}
            className={cn(
              "flex h-13 cursor-pointer items-center justify-center gap-2 rounded-[14px] bg-accent text-body font-extrabold text-primary-deep focus-visible:outline-white",
              "disabled:cursor-wait disabled:opacity-70",
            )}
          >
            {inSession ? <Send className="size-4" aria-hidden /> : <Phone className="size-4" aria-hidden />}
            {primaryLabel}
          </button>
        </div>
      </div>
      <p className="text-center text-small text-text-2">
        Marque <strong className="tabular">{USSD_SERVICE_CODE}</strong> e prima Ligar. Código e nome do serviço ilustrativos.
      </p>
    </section>
  );
}
