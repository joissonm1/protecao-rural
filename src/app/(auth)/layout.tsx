import type * as React from "react";
import Image from "next/image";
import { BackHome, BrandMark } from "@/components/shared";
import { LoginCarousel } from "@/features/auth/login-carousel";
import { LegalLinks } from "@/features/landing/legal-links";

/** Layout simples sem sidebar (G1): fotografia sem pessoas com onboarding à esquerda (54%), formulário à direita (verde, decisão 149). */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-col bg-primary-deep lg:flex-row">
      <section className="relative hidden overflow-hidden bg-primary-deep lg:flex lg:w-[54%] lg:flex-col lg:justify-between lg:gap-8 lg:px-14 lg:py-12">
        <Image
          src="/landing/chuva.jpg"
          alt="Nuvens de chuva sobre a savana"
          fill
          priority
          sizes="54vw"
          className="object-cover object-center"
        />
        <div aria-hidden className="absolute inset-0 bg-primary-deep/70" />
        <BrandMark inverse className="relative" />
        <div className="relative flex flex-col gap-4 [text-shadow:0_1px_3px_rgb(0_0_0/0.6),0_0_14px_rgb(0_0_0/0.35)]">
          <LoginCarousel />
          <p className="text-small text-white/80">Hackathon NOSSA Seguros · ITEL 2026 · Protótipo</p>
        </div>
      </section>
      <section className="flex flex-1 flex-col gap-10 bg-primary-deep px-6 py-10 text-white [&_:focus-visible]:outline-white lg:items-center lg:justify-center lg:px-14">
        <div className="flex w-full max-w-[420px] items-center justify-between gap-3">
          <BrandMark inverse className="lg:hidden" />
          <BackHome inverse className="-mr-2 lg:ml-auto" />
        </div>
        <div className="flex w-full max-w-[420px] flex-1 flex-col justify-center lg:flex-none">{children}</div>
        <LegalLinks className="w-full max-w-[420px] text-small" />
      </section>
    </div>
  );
}
