"use client";
import { Boxes } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useDemoProduct, useSetDemoProduct } from "@/lib/api";
import { cn } from "@/lib/utils";

/**
 * G9 · trocar o produto da demonstração (A, piloto, ou B), só por configuração. Mostra região, cultura, direcção do risco e limites.
 * No mock só muda o produto indicado e os limites: a carteira e o painel continuam a ser os do produto A.
 */
export function ProductCard() {
  const q = useDemoProduct();
  const set = useSetDemoProduct();
  const d = q.data;

  return (
    <Card className="flex flex-[1_1_420px] flex-col gap-3.5 p-[22px]" aria-label="Produto da demonstração">
      <h2 className="flex items-center gap-2 text-section font-bold">
        <Boxes className="size-5 text-primary" aria-hidden /> Produto da demonstração
      </h2>
      {q.isError ? (
        <Alert tone="err">Não foi possível carregar os produtos.</Alert>
      ) : !d ? (
        <p className="text-sm text-text-2">A carregar…</p>
      ) : (
        <>
          <div role="group" aria-label="Produtos" className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3">
            {d.available.map((p) => {
              const on = d.active.id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={on}
                  disabled={set.isPending}
                  onClick={() => set.mutate(p.id)}
                  className={cn(
                    "flex cursor-pointer flex-col items-start gap-1.5 rounded-card bg-surface p-4 text-left text-text hover:bg-primary-tint/30",
                    on ? "border-2 border-primary" : "border border-border",
                  )}
                >
                  <strong>{p.name}</strong>
                  <span className="text-small text-text-2">
                    {p.region} · {p.crop}
                  </span>
                  <Badge tone={p.direction === "SECA" ? "warn" : "info"}>{p.direction === "SECA" ? "Falta de chuva" : "Excesso de chuva"}</Badge>
                </button>
              );
            })}
          </div>
          <dl className="tabular m-0 grid grid-cols-[auto_1fr] gap-x-3.5 gap-y-1.5 text-sm">
            <dt className="text-text-2">Janela</dt>
            <dd className="m-0">{d.active.windowLabel}</dd>
            <dt className="text-text-2">Paga quando</dt>
            <dd className="m-0">{d.active.limitsLabel}</dd>
          </dl>
          {!d.active.pilot ? <Alert tone="warn">{d.active.note}</Alert> : <p className="text-small text-text-2">{d.active.note}</p>}
          <p className="text-small text-text-2">
            Uma apólice cobre uma cultura, uma região e uma campanha (RN-09). O produto B usa o mesmo motor, só com outra configuração (RN-87). No mock, a
            carteira e o painel continuam a ser os do produto A.
          </p>
        </>
      )}
    </Card>
  );
}
