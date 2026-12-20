import type * as React from "react";
import { BackHome, BrandMark } from "@/components/shared";

/** Layout próprio e público do simulador USSD: marca (a faixa SIMULADO saiu com o backend real, decisão 121). */
export default function UssdLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-bg">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-16 max-w-portal items-center justify-between gap-3 px-4 sm:px-8">
          <BrandMark />
          <BackHome />
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}
