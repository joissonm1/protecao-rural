import type * as React from "react";
import Image from "next/image";
import { BrandMark } from "@/components/shared";
import { LoginCarousel } from "@/features/auth/login-carousel";
import { LegalLinks } from "@/features/landing/legal-links";

/** Layout simples sem sidebar (G1): fotografia com onboarding automático à esquerda (54%), formulário à direita (azul). */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-col bg-primary lg:flex-row">
      <section className="relative hidden overflow-hidden bg-primary lg:flex lg:w-[54%] lg:flex-col lg:justify-between lg:gap-8 lg:px-14 lg:py-12">
        <Image
          src="/assets/imagem.png"
          alt="Agricultora a segurar espigas de massango (imagem ilustrativa)"
          fill
          priority
          sizes="54vw"
          className="object-cover object-[center_25%]"
        />
        <div aria-hidden className="absolute inset-0 bg-black/40" />
        <div className="relative w-fit rounded-2xl bg-white px-4 py-3">
          <Image src="/assets/logo_nossa_corte.webp" alt="NOSSA Seguros" width={766} height={185} priority className="h-9 w-auto" />
        </div>
        <div className="relative flex flex-col gap-4 [text-shadow:0_1px_3px_rgb(0_0_0/0.6),0_0_14px_rgb(0_0_0/0.35)]">
          <LoginCarousel />
          <p className="text-small text-white/80">Hackathon NOSSA Seguros · ITEL 2026 · Protótipo</p>
        </div>
      </section>
      <section className="flex flex-1 flex-col gap-10 bg-primary px-6 py-10 text-white [&_:focus-visible]:outline-white lg:items-center lg:justify-center lg:px-14">
        <BrandMark inverse className="lg:hidden" />
        <div className="flex w-full max-w-[420px] flex-1 flex-col justify-center lg:flex-none">{children}</div>
        <LegalLinks className="w-full max-w-[420px] text-small" />
      </section>
    </div>
  );
}
