"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Cookie } from "lucide-react";

const KEY = "pr-cookie-notice";

/**
 * Aviso de cookies (decisão 117). O site só usa armazenamento estritamente necessário, por isso o aviso informa
 * e não pede consentimento. Não bloqueia o ecrã, não esconde conteúdo importante e lembra-se que foi lido
 * (se o navegador não deixar guardar, volta a aparecer, sem erro).
 */
export function CookieNotice() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      setShow(localStorage.getItem(KEY) !== "1");
    } catch {
      setShow(true);
    }
  }, []);

  if (!show) return null;

  const close = () => {
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      /* sem armazenamento: só esconde nesta visita */
    }
    setShow(false);
  };

  return (
    <section
      aria-label="Aviso de cookies"
      className="fixed inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-[70] mx-auto max-w-[640px] rounded-card border border-border bg-surface p-4 text-text shadow-overlay sm:inset-x-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Cookie className="hidden size-5 shrink-0 text-primary sm:block" aria-hidden />
        <p className="flex-1 text-sm leading-relaxed">
          Usamos só o armazenamento necessário para o site funcionar (sessão e preferências). Sem publicidade nem estatísticas.{" "}
          <Link href="/cookies" className="font-semibold underline underline-offset-4">
            Saber mais
          </Link>
        </p>
        <button
          type="button"
          onClick={close}
          className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-control bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          Percebi
        </button>
      </div>
    </section>
  );
}
