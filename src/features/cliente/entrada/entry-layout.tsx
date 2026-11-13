import type * as React from "react";

/** Entrada do cliente (C1, C1b): sem cabeçalho nem separadores; coluna do formulário e, ao lado, a caixa de SMS simulada. */
export function EntryLayout({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto flex w-full max-w-[1000px] flex-1 flex-col px-6 pt-7 pb-6">{children}</div>;
}
