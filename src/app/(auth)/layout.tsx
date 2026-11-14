import type * as React from "react";
import { BrandMark } from "@/components/shared";
import { LoginCarousel } from "@/features/auth/login-carousel";

/** Layout simples sem sidebar (G1): onboarding automático à esquerda (branco), formulário à direita (azul). */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-col bg-surface lg:flex-row">
      <section className="hidden flex-1 flex-col justify-between gap-8 px-14 py-12 lg:flex">
        <BrandMark />
        <LoginCarousel />
        <p className="text-small text-text-2">Hackathon NOSSA Seguros · ITEL 2026 · Protótipo</p>
      </section>
      <section className="flex flex-1 flex-col gap-10 bg-primary px-6 py-10 text-white [&_:focus-visible]:outline-white lg:items-center lg:justify-center lg:px-14">
        <BrandMark inverse className="lg:hidden" />
        <div className="flex w-full max-w-[420px] flex-1 flex-col justify-center lg:flex-none">{children}</div>
      </section>
    </div>
  );
}
