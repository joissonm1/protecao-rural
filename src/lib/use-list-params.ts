"use client";
import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type Patch = Record<string, string | number | undefined | null>;

/**
 * Filtros, página e selecção das listas nos search params (convenção do projecto).
 * `set` muda a URL sem recarregar; mudar um filtro volta à página 1 (a menos que o patch traga `page`).
 */
export function useListParams() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  const get = (key: string) => sp.get(key) || undefined;
  const page = Math.max(1, Math.floor(Number(sp.get("page"))) || 1);

  /** URL desta lista com o patch aplicado. */
  const href = useCallback(
    (patch: Patch) => {
      const next = new URLSearchParams(sp.toString());
      for (const [k, v] of Object.entries(patch)) {
        if (v === undefined || v === null || v === "") next.delete(k);
        else next.set(k, String(v));
      }
      if (!("page" in patch) && !("sel" in patch)) next.delete("page");
      if (next.get("page") === "1") next.delete("page");
      const qs = next.toString();
      return qs ? `${pathname}?${qs}` : pathname;
    },
    [pathname, sp],
  );

  const set = useCallback((patch: Patch) => router.replace(href(patch), { scroll: false }), [router, href]);

  return { get, page, set, href };
}

/** Devolve `value` se estiver na lista de valores válidos; senão `undefined` (URL editado à mão). */
export const oneOf = <T extends string>(value: string | undefined, valid: readonly T[]): T | undefined =>
  valid.includes(value as T) ? (value as T) : undefined;
