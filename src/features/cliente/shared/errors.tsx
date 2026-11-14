"use client";
import { ApiRequestError } from "@/lib/api";
import type { ClientApiError } from "@/types";
import { Alert } from "@/components/ui/alert";
import { cn } from "@/lib/utils";

/** Erro da API do cliente ({ code, message, rule, ... }) ou null (ex.: sem ligação). */
export function apiError(e: unknown): (ClientApiError & { status: number }) | null {
  return e instanceof ApiRequestError ? { ...(e.body as ClientApiError), status: e.status } : null;
}

export const errorCode = (e: unknown) => apiError(e)?.code ?? null;

/** Mensagem humana do erro; sem resposta da API, uma mensagem de ligação. */
export const errorMessage = (e: unknown) =>
  apiError(e)?.message ?? "Não foi possível falar com o servidor. Verifique a ligação e tente de novo.";

/** O código RN só aparece aqui, escondido em "Detalhes" (nunca no texto principal do agricultor). */
export function ErrorDetails({ error, className }: { error: unknown; className?: string }) {
  const e = apiError(error);
  if (!e) return null;
  return (
    <details className={cn("text-small", className)}>
      <summary className="cursor-pointer font-semibold">Detalhes</summary>
      <p className="mt-1 font-mono text-caption">
        {e.code}
        {e.rule ? ` · ${e.rule}` : ""} · HTTP {e.status}
      </p>
    </details>
  );
}

/** Aviso de erro com a mensagem da API e os detalhes técnicos escondidos. */
export function ErrorAlert({ error, className }: { error: unknown; className?: string }) {
  if (!error) return null;
  return (
    <Alert tone="err" className={cn("text-base", className)}>
      <p>{errorMessage(error)}</p>
      <ErrorDetails error={error} className="mt-1" />
    </Alert>
  );
}
