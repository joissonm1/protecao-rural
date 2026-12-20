"use client";
import Link from "next/link";
import {
  ChevronRight,
  Inbox,
  Lock,
  Sparkles,
  TriangleAlert,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { DashboardAlert, DashboardAlertKind } from "@/types";
import { PortfolioLimitDialog } from "./portfolio-limit-dialog";

/** Cartões brancos e iguais; a cor do tipo fica só no ícone (decisão 170: menos cores de fundo). */
const STYLE: Record<DashboardAlertKind, { icon: LucideIcon; cls: string }> = {
  EXCEPCOES: { icon: Inbox, cls: "bg-info-bg text-info-fg" },
  FONTE: { icon: TriangleAlert, cls: "bg-warning-bg text-warning-fg" },
  PAGAMENTOS: { icon: Wallet, cls: "bg-error-bg text-error-fg" },
  LIMITE_CARTEIRA: { icon: Lock, cls: "bg-primary-tint text-primary" },
  SEGUNDA_OPINIAO: { icon: Sparkles, cls: "bg-primary-tint text-primary" },
};

const itemCls =
  "group flex w-full items-center gap-3 rounded-control border border-border bg-surface p-3 text-left text-text no-underline transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-px hover:border-primary/40 hover:text-text hover:shadow-card motion-reduce:transition-none motion-reduce:hover:translate-y-0";

function Body({ a }: { a: DashboardAlert }) {
  const { icon: Icon, cls } = STYLE[a.kind];
  return (
    <>
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-tile",
          cls,
        )}
      >
        <Icon className="size-5" strokeWidth={1.75} aria-hidden />
      </span>
      <span className="flex-1 text-sm">
        <strong className="text-text">{a.title}</strong>
        <br />
        <span className="text-text-2">
          {a.detail}
          {a.rule ? ` (${a.rule})` : null}
        </span>
      </span>
      <ChevronRight
        className="size-[18px] shrink-0 text-text-2 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
        aria-hidden
      />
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
        {alerts.length === 0 ? (
          <p className="text-sm text-text-2">Nada a tratar.</p>
        ) : null}
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {alerts.map((a) => (
            <li key={`${a.kind}-${a.title}`}>
              {a.kind === "LIMITE_CARTEIRA" && a.caseId ? (
                <PortfolioLimitDialog alert={a} caseId={a.caseId}>
                  <button
                    type="button"
                    className={cn(itemCls, "cursor-pointer")}
                  >
                    <Body a={a} />
                  </button>
                </PortfolioLimitDialog>
              ) : (
                <Link href={a.href} className={itemCls}>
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
