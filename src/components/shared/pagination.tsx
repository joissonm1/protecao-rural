"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatInt } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Paginação das listas (G4 e lista de sinistros): "1–6 de 1 248" + páginas. */
export function Pagination({
  page,
  pageSize,
  total,
  onPage,
}: {
  page: number;
  pageSize: number;
  total: number;
  onPage: (p: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const visible = Array.from({ length: Math.min(3, pages) }, (_, i) => Math.min(Math.max(1, page - 1), Math.max(1, pages - 2)) + i);
  const btn = "flex size-10 items-center justify-center rounded-nav text-sm font-semibold";

  return (
    <nav aria-label="Paginação" className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
      <span className="tabular text-small text-text-2">
        {from}–{to} de {formatInt(total)}
      </span>
      <div className="flex gap-1">
        <button type="button" className={cn(btn, "text-text-2 hover:bg-primary-tint disabled:opacity-40")} disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Página anterior">
          <ChevronLeft className="size-4" aria-hidden />
        </button>
        {visible.map((p) => (
          <button
            key={p}
            type="button"
            aria-current={p === page ? "page" : undefined}
            className={cn(btn, p === page ? "bg-primary text-white" : "text-text hover:bg-primary-tint")}
            onClick={() => onPage(p)}
          >
            {p}
          </button>
        ))}
        <button type="button" className={cn(btn, "text-text-2 hover:bg-primary-tint disabled:opacity-40")} disabled={page >= pages} onClick={() => onPage(page + 1)} aria-label="Página seguinte">
          <ChevronRight className="size-4" aria-hidden />
        </button>
      </div>
    </nav>
  );
}
