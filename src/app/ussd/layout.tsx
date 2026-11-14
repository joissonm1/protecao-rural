import { FlaskConical } from "lucide-react";
import type * as React from "react";
import { BrandMark } from "@/components/shared";

/** Layout próprio e público do simulador USSD: marca e faixa SIMULADO (decisão 51). */
export default function UssdLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-bg">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-16 max-w-portal items-center px-4 sm:px-8">
          <BrandMark />
        </div>
      </header>
      <div
        role="note"
        className="demo-stripes flex min-h-7 flex-wrap items-center justify-center gap-x-2 px-4 py-1 text-center text-caption font-bold tracking-[.08em] text-warning-fg uppercase"
      >
        <FlaskConical className="size-3.5" aria-hidden />
        <span>Simulado</span>
        <span className="font-semibold tracking-normal normal-case">Simulador USSD · código e nome do serviço ilustrativos</span>
      </div>
      <main className="flex-1">{children}</main>
    </div>
  );
}
