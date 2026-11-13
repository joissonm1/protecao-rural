import Link from "next/link";
import type * as React from "react";
import { ArrowLeft } from "lucide-react";

/** Título da tela com "Voltar" opcional (cabeçalho de 60 px das telas do telemóvel). */
export function ScreenHeader({ title, back, extra }: { title: string; back?: string; extra?: React.ReactNode }) {
  return (
    <div className="flex min-h-[60px] items-center gap-1.5 print:hidden">
      {back ? (
        <Link href={back} aria-label="Voltar" className="-ml-2 flex size-12 items-center justify-center rounded-control text-primary hover:bg-primary-tint">
          <ArrowLeft className="size-6" aria-hidden />
        </Link>
      ) : null}
      <h1 className="flex-1 text-[18px] font-bold md:text-[24px] md:font-extrabold">{title}</h1>
      {extra}
    </div>
  );
}
