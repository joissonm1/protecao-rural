import { ChevronDown, Search } from "lucide-react";

/**
 * Barra de topo de todas as telas: pesquisa em pílula e, no Painel, o período. Só visual por agora (sem função na API),
 * por isso os dois controlos estão desactivados (decisão 98). Deixa espaço ao botão que volta a mostrar a barra lateral.
 */
export function TopBar({ showPeriod = false }: { showPeriod?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-3 group-data-[collapsed=true]:lg:pl-[60px]">
      <div
        role="search"
        className="flex h-12 min-w-[220px] flex-1 items-center gap-2.5 rounded-control border border-border-subtle bg-surface px-4 shadow-card"
      >
        <Search className="size-[18px] shrink-0 text-text-3" strokeWidth={1.75} aria-hidden />
        <input
          type="search"
          disabled
          aria-label="Pesquisar (ainda não disponível)"
          placeholder="Pesquisar apólices, sinistros…"
          className="min-w-0 flex-1 bg-transparent text-small text-text placeholder:text-text-2 disabled:cursor-not-allowed"
        />
      </div>
      {showPeriod ? (
      <div className="relative">
        <select
          disabled
          aria-label="Período (ainda não disponível)"
          className="h-12 cursor-not-allowed appearance-none rounded-control border border-border-subtle bg-surface pr-10 pl-5 text-small font-medium text-text shadow-card"
        >
          <option>Últimos 7 dias</option>
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-text-3"
          aria-hidden
        />
      </div>
      ) : null}
    </div>
  );
}
