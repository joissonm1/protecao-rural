import Image from "next/image";
import { RuralBrand } from "@/components/shared/rural-brand";

/** Marca do site sobre o azul: a mesma do resto da plataforma (decisão 156). */
export function NossaBrand({ size = "md" }: { size?: "md" | "lg" }) {
  return <RuralBrand tone="onDark" size={size} />;
}

/**
 * Logótipo de uma instituição no carrossel (decisão 158). Os logótipos a cores vão num cartão branco, para manterem as
 * cores oficiais sobre o azul; os brancos (`onDark`) ficam directamente sobre o azul. Sem logótipo, um escudo com o nome.
 */
export function InstitutionLogo({ short, name, logo }: { short: string; name: string; logo?: { src: string; width: number; height: number; onDark?: boolean } }) {
  if (!logo) return <InstitutionShield short={short} name={name} />;
  // Dimensões do tamanho mostrado (32 ou 36 px de altura), para o next/image não servir a versão de 1920 px (decisão 173).
  const h = logo.onDark ? 32 : 36;
  const w = Math.round((logo.width * h) / logo.height);
  const img = <Image src={logo.src} alt="" width={w} height={h} className={logo.onDark ? "h-8 w-auto" : "h-9 w-auto"} unoptimized={logo.src.endsWith(".svg")} />;
  return (
    <span className="flex items-center gap-3 whitespace-nowrap">
      {logo.onDark ? img : <span className="flex h-12 items-center rounded-control bg-white px-3">{img}</span>}
      <span className="text-caption leading-tight text-text-on-dark">{name}</span>
    </span>
  );
}

/** Escudo com o nome curto, para quem não tem logótipo disponível. */
export function InstitutionShield({ short, name }: { short: string; name: string }) {
  return (
    <span className="flex items-center gap-3 whitespace-nowrap">
      <svg viewBox="0 0 40 48" className="h-11 w-9 shrink-0" aria-hidden>
        <path d="M20 1 2 7v14c0 12 7.5 21 18 26 10.5-5 18-14 18-26V7L20 1Z" fill="rgba(255,255,255,.06)" stroke="rgba(201,216,238,.45)" strokeWidth="1.5" />
        <text x="20" y="27" textAnchor="middle" fontSize={short.length > 4 ? 7.5 : 9} fontWeight="800" fill="#c9d8ee" fontFamily="var(--font-display)">
          {short}
        </text>
      </svg>
      <span className="text-left leading-tight">
        <span className="block font-display text-[15px] font-bold text-white">{short}</span>
        <span className="block text-caption text-text-on-dark">{name}</span>
      </span>
    </span>
  );
}

/**
 * Indicação das lojas (decisões 112 e 117): desenho próprio, sem as imagens oficiais. A app ainda não está publicada,
 * por isso não é uma ligação nem diz "Disponível": é um aviso "Em breve", sem acção.
 */
export function StoreBadge({ store, tone = "dark" }: { store: "google" | "apple"; tone?: "dark" | "light" }) {
  const google = store === "google";
  return (
    <span
      role="img"
      aria-label={google ? "Google Play: em breve, ainda não publicada" : "App Store: em breve, ainda não publicada"}
      className={
        tone === "light"
          ? "inline-flex min-h-[60px] items-center gap-3 rounded-control bg-white px-5 text-primary-ink"
          : "inline-flex min-h-[60px] items-center gap-3 rounded-control bg-primary-ink px-5 text-white ring-1 ring-white/10"
      }
    >
      {google ? (
        <svg viewBox="0 0 24 24" className="size-7" aria-hidden>
          <path d="M3.6 2.3 13.3 12l-9.7 9.7c-.4-.2-.6-.6-.6-1.1V3.4c0-.5.2-.9.6-1.1Z" fill="#00c800" />
          <path d="m16.6 8.7-3.3 3.3-9.7-9.7c.3-.2.8-.2 1.2 0l11.8 6.4Z" fill="#7fb5f5" />
          <path d="m16.6 15.3-11.8 6.4c-.4.2-.9.2-1.2 0l9.7-9.7 3.3 3.3Z" fill="#2b7bd8" />
          <path d="m20.3 10.7-3.7-2-3.3 3.3 3.3 3.3 3.7-2c1-.6 1-2 0-2.6Z" fill="#9bd33f" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className={tone === "light" ? "size-7 fill-primary-ink" : "size-7 fill-white"} aria-hidden>
          <path d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8s2 .8 3.4.8c1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9-.1 0-2.7-1-2.7-4.1ZM13.9 4.9c.7-.9 1.2-2 1-3.2-1 0-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.2.1 2.3-.6 3.1-1.5Z" />
        </svg>
      )}
      <span className="text-left leading-tight">
        <span className={tone === "light" ? "block text-[11px] font-medium uppercase tracking-[.08em] text-text-2" : "block text-[11px] font-medium uppercase tracking-[.08em] text-text-on-dark"}>{google ? "Em breve no" : "Em breve na"}</span>
        <span className="block font-display text-[17px] font-bold">{google ? "Google Play" : "App Store"}</span>
      </span>
    </span>
  );
}
