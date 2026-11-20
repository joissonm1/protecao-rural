"use client";
import Link from "next/link";
import { ChevronRight, Inbox, Lock, Sparkles, TriangleAlert, Wallet, type LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { DashboardAlert, DashboardAlertKind } from "@/types";
import { PortfolioLimitDialog } from "./portfolio-limit-dialog";

const STYLE: Record<DashboardAlertKind, { icon: LucideIcon; cls: string }> = {
  EXCEPCOES: { icon: Inbox, cls: "bg-info-bg text-info-fg hover:text-info-fg" },
  FONTE: { icon: TriangleAlert, cls: "bg-warning-bg text-warning-fg hover:text-warning-fg" },
  PAGAMENTOS: { icon: Wallet, cls: "bg-error-bg text-error-fg hover:text-error-fg" },
  LIMITE_CARTEIRA: { icon: Lock, cls: "bg-primary-tint text-primary hover:text-primary" },
  SEGUNDA_OPINIAO: { icon: Sparkles, cls: "bg-primary-tint text-primary hover:text-primary" },
};

const itemCls =
  "flex w-full items-center gap-3 rounded-control p-3 text-left no-underline transition-shadow hover:shadow-card";

function Body({ a }: { a: DashboardAlert }) {
  const { icon: Icon } = STYLE[a.kind];
  return (
    <>
      <span className="flex size-10 shrink-0 items-center justify-center rounded-tile bg-surface/70">
        <Icon className="size-5" strokeWidth={1.75} aria-hidden />
      </span>
      <span className="flex-1 text-sm">
        <strong>{a.title}</strong>
        <br />
        {a.detail}
        {a.rule ? ` (${a.rule})` : null}
      </span>
      <ChevronRight className="size-[18px] shrink-0" aria-hidden />
    </>
  );
}

/** "Precisa de atenção" do G2: excepções → O1, fontes → G7, pagamentos → G6, limite de carteira → modal (RN-54). */
export function AttentionCard({ alerts }: { alerts: DashboardAlert[] }) {
  return (
    <section aria-labelledby="attention-title" className="flex min-w-0">
      <Card className="flex min-w-0 flex-1 flex-col gap-4 p-6">
        <h2 id="attention-title" className="text-section font-semibold">
          Precisa de atenção
        </h2>
        {alerts.length === 0 ? <p className="text-sm text-text-2">Nada a tratar.</p> : null}
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {alerts.map((a) => (
            <li key={`${a.kind}-${a.title}`}>
              {a.kind === "LIMITE_CARTEIRA" && a.caseId ? (
                <PortfolioLimitDialog alert={a} caseId={a.caseId}>
                  <button type="button" className={cn(itemCls, "cursor-pointer", STYLE[a.kind].cls)}>
                    <Body a={a} />
                  </button>
                </PortfolioLimitDialog>
              ) : (
                <Link href={a.href} className={cn(itemCls, STYLE[a.kind].cls)}>
                  <Body a={a} />
                </Link>
              )}
            </li>
          ))}
        </ul>
      </Card>
    </section>
  );
}
