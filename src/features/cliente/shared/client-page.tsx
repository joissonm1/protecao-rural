"use client";
import type * as React from "react";
import { cn } from "@/lib/utils";
import { PolicyAside } from "./policy-card";
import { ScreenHeader } from "./screen-header";
import { useMainPolicy } from "./use-main-policy";

function AutoAside() {
  const { policy } = useMainPolicy();
  return policy ? <PolicyAside policy={policy} /> : null;
}

/**
 * Página do cliente: coluna central de 560 px (mobile-first) e, a partir de 1024 px, o resumo da apólice ao lado (skill §12).
 * `aside={false}` tira o resumo; `footer` fica fixo em baixo no telemóvel (acção principal do fluxo).
 */
export function ClientPage({
  title,
  back,
  extra,
  aside = true,
  footer,
  children,
  className,
}: {
  title: string;
  back?: string;
  extra?: React.ReactNode;
  aside?: boolean | React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  const asideNode = aside === true ? <AutoAside /> : aside || null;
  return (
    <div className={cn("mx-auto w-full max-w-[560px] px-4 pt-2 md:px-6", asideNode && "lg:max-w-[936px]", footer ? "pb-36 md:pb-12" : "pb-28 md:pb-12")}>
      <div className={cn(asideNode && "lg:grid lg:grid-cols-[560px_320px] lg:justify-center lg:gap-8")}>
        <div className={cn("flex min-w-0 flex-col gap-5", className)}>
          <ScreenHeader title={title} back={back} extra={extra} />
          {children}
          {footer ? (
            <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-surface px-5 pt-3 pb-4 md:static md:border-0 md:bg-transparent md:p-0">
              {footer}
            </div>
          ) : null}
        </div>
        {asideNode ? <aside className="hidden pt-[60px] lg:flex lg:flex-col lg:gap-4">{asideNode}</aside> : null}
      </div>
    </div>
  );
}
