import type * as React from "react";
import { ClientDemoBand } from "@/features/cliente/shared";

/** Cliente (agricultor), decisão 36: faixa SIMULADO em todas as telas (só na demonstração). */
export default function ClienteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-col bg-bg text-base">
      <ClientDemoBand />
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  );
}
