"use client";

import { useEffect, useState, type FormEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, Search, X } from "lucide-react";

/** Listas que filtram por `?q=`: a pesquisa da barra de topo actualiza-as no próprio sítio. */
const LISTS = ["/gestor/carteira", "/gestor/sinistros", "/gestor/pagamentos", "/operador/sinistros"];

/** Destino da pesquisa quando a tela actual não é uma lista: pelo prefixo do código, ou apólices/sinistros por defeito. */
function target(q: string, pathname: string): string {
  const operador = pathname.startsWith("/operador");
  const s = q.trim().toUpperCase();
  if (s.startsWith("SN-")) return operador ? "/operador/sinistros" : "/gestor/sinistros";
  if (s.startsWith("PG-") && !operador) return "/gestor/pagamentos";
  return operador ? "/operador/sinistros" : "/gestor/carteira";
}

/**
 * Barra de topo de todas as telas: pesquisa e, no Painel, o período (ainda sem função na API, desactivado).
 * A pesquisa leva para a lista certa com `?q=` (apólice, sinistro ou pagamento); numa lista, filtra-a.
 */
export function TopBar({ showPeriod = false }: { showPeriod?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const onList = LISTS.some((p) => pathname === p);
  const current = onList ? (params.get("q") ?? "") : "";
  const [text, setText] = useState(current);
  useEffect(() => setText(current), [current]);

  function submit(e: FormEvent) {
    e.preventDefault();
    const q = text.trim();
    const base = onList ? pathname : target(q, pathname);
    const next = new URLSearchParams(onList ? params.toString() : "");
    if (q) next.set("q", q);
    else next.delete("q");
    next.delete("page");
    next.delete("sel");
    const qs = next.toString();
    router.push(qs ? `${base}?${qs}` : base);
  }

  return (
    <div className="flex flex-wrap items-center gap-3 group-data-[collapsed=true]:lg:pl-[60px]">
      <form
        role="search"
        onSubmit={submit}
        className="flex h-11 min-w-[220px] flex-1 items-center gap-2.5 rounded-control border border-border bg-surface px-3.5 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20"
      >
        <Search className="size-[18px] shrink-0 text-text-3" strokeWidth={1.75} aria-hidden />
        <input
          type="search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Pesquisar apólices, sinistros e pagamentos"
          placeholder="Pesquisar apólices, sinistros, pagamentos…"
          className="min-w-0 flex-1 bg-transparent text-small text-text outline-none placeholder:text-text-2 [&::-webkit-search-cancel-button]:hidden"
        />
        {text ? (
          <button
            type="button"
            aria-label="Limpar a pesquisa"
            onClick={() => {
              setText("");
              if (current) {
                const next = new URLSearchParams(params.toString());
                next.delete("q");
                next.delete("page");
                const qs = next.toString();
                router.push(qs ? `${pathname}?${qs}` : pathname);
              }
            }}
            className="cursor-pointer text-text-3 hover:text-text"
          >
            <X className="size-4" aria-hidden />
          </button>
        ) : null}
      </form>
      {showPeriod ? (
        <div className="relative">
          <select
            disabled
            aria-label="Período (ainda não disponível)"
            className="h-11 cursor-not-allowed appearance-none rounded-control border border-border bg-surface pr-10 pl-4 text-small font-medium text-text"
          >
            <option>Últimos 7 dias</option>
          </select>
          <ChevronDown
            className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-text-3"
            aria-hidden
          />
        </div>
      ) : null}
    </div>
  );
}
