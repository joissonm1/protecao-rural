import type * as React from "react";

/** Cliente (agricultor), decisão 36: faixa SIMULADO em todas as telas (só na demonstração). `cliente-root`: botões da app (decisão 149). */
export default function ClienteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="cliente-root flex min-h-full flex-col bg-bg text-base">
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  );
}
