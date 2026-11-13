import type * as React from "react";
import { BrandMark } from "@/components/shared";

/** Layout simples sem sidebar (G1): painel azul à esquerda, formulário à direita. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-wrap bg-bg">
      <section className="flex flex-[1_1_520px] flex-col justify-between gap-10 bg-primary p-14 text-white">
        <BrandMark inverse />
        <div className="flex max-w-[520px] flex-col gap-4">
          <span className="text-caption font-bold tracking-[.08em] text-accent uppercase">Portal interno</span>
          <h1 className="text-[40px] leading-[1.15] font-extrabold text-white">
            Seguro paramétrico de seca para o massango do Cunene
          </h1>
          <p className="text-[17px] leading-[1.55] text-[#C9D8EE]">
            Configure o produto, acompanhe a carteira e as fontes de dados, e decida os casos que o sistema não resolve
            sozinho.
          </p>
        </div>
        <p className="text-small text-[#C9D8EE]">Hackathon NOSSA Seguros · ITEL 2026 · Protótipo</p>
      </section>
      <section className="flex flex-[1_1_480px] items-center justify-center px-6 py-12">{children}</section>
    </div>
  );
}
