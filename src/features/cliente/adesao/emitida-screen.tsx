"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CircleCheck, Download } from "lucide-react";
import { useClientPolicy } from "@/lib/api";
import { formatKz } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/status-badge";
import { ClientPage, dayMonthLong, dayMonthShort } from "../shared";

/** C4b: apólice emitida depois do pagamento CONFIRMADO. A apólice vem em `?apolice=`. */
export function EmitidaScreen() {
  const params = useSearchParams();
  const id = params.get("apolice") ?? undefined;
  const policy = useClientPolicy(id);
  const p = policy.data;
  return (
    <ClientPage title="Apólice emitida" aside={false}>
      <section className="flex flex-1 flex-col items-center gap-5 py-6 text-center" aria-live="polite">
        <span className="flex size-[88px] items-center justify-center rounded-full bg-success-bg text-success">
          <CircleCheck className="size-11" strokeWidth={1.75} aria-hidden />
        </span>
        <h2 className="text-[26px] leading-tight font-extrabold">O seu massango está protegido</h2>
        {p ? (
          <>
            <p className="text-base leading-normal text-text-2">
              Pagamento de <strong className="text-text tabular">{formatKz(p.premium.farmer)}</strong> recebido. Enviámos um SMS com o
              número da apólice.
            </p>
            <div className="flex w-full flex-col gap-2 rounded-card border border-border bg-surface p-4 text-left">
              <div className="label-caps">Apólice</div>
              <div className="font-display text-[20px] font-extrabold text-primary tabular">{p.id}</div>
              <div className="flex flex-wrap gap-2">
                <StatusBadge kind="policy" status={p.status} />
                <Badge tone="neu">
                  Cobertura {dayMonthShort(p.windowStart)} – {dayMonthShort(p.windowEnd)}
                </Badge>
              </div>
            </div>
            <p className="text-sm text-text-2">
              A {dayMonthLong(p.windowStart)} começamos a medir a chuva da sua zona e avisamos por SMS.
            </p>
          </>
        ) : (
          <div className="h-40 w-full animate-pulse rounded-card bg-primary-tint" />
        )}
      </section>
      {p ? (
        <div className="flex flex-col gap-3">
          <Button asChild className="w-full">
            <Link href={`/apolices/${p.id}`}>Ver a minha apólice</Link>
          </Button>
          <Button asChild variant="tertiary" className="w-full">
            <Link href={`/apolices/${p.id}/imprimir`}>
              <Download aria-hidden />
              Descarregar PDF
            </Link>
          </Button>
        </div>
      ) : null}
    </ClientPage>
  );
}
