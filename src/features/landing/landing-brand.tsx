import Image from "next/image";
import nossaMark from "../../../public/landing/nossa-mark.png";

/** Marca do site: símbolo da NOSSA + "NOSSA Seguros · Protecção Rural". */
export function NossaBrand({ size = "md" }: { size?: "md" | "lg" }) {
  return (
    <span className="flex items-center gap-3">
      <Image src={nossaMark} alt="" width={40} height={40} className={size === "lg" ? "size-11 rounded-[9px]" : "size-9 rounded-[8px]"} />
      <span className="shrink-0 leading-[1.1]">
        <span className="block whitespace-nowrap font-display text-[15px] font-extrabold tracking-[.06em] text-white">
          NOSSA <span className="font-semibold text-[#9bd33f]">Seguros</span>
        </span>
        <span className="block text-caption font-semibold text-text-on-dark">Protecção Rural</span>
      </span>
    </span>
  );
}

/** Emblema em escudo para a faixa de instituições (nome curto + o que fazem). Não usa os logótipos oficiais. */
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

/** Botões das lojas (decisão 112): desenho próprio, sem as imagens oficiais. Ainda sem página nas lojas. */
export function StoreBadge({ store, tone = "dark" }: { store: "google" | "apple"; tone?: "dark" | "light" }) {
  const google = store === "google";
  return (
    <a
      href="#app"
      aria-label={google ? "Descarregar no Google Play (em breve)" : "Descarregar na App Store (em breve)"}
      className={
        tone === "light"
          ? "group inline-flex min-h-[60px] items-center gap-3 rounded-[14px] bg-white px-5 text-primary-ink shadow-[0_18px_40px_-16px_rgba(0,0,0,.6)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_50px_-18px_rgba(0,0,0,.7)]"
          : "group inline-flex min-h-[60px] items-center gap-3 rounded-[14px] bg-primary-ink px-5 text-white shadow-[0_14px_30px_-14px_rgba(0,17,43,.8)] ring-1 ring-white/10 transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary"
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
        <span className={tone === "light" ? "block text-[11px] font-medium uppercase tracking-[.08em] text-text-2" : "block text-[11px] font-medium uppercase tracking-[.08em] text-text-on-dark"}>{google ? "Disponível no" : "Descarregar na"}</span>
        <span className="block font-display text-[17px] font-bold">{google ? "Google Play" : "App Store"}</span>
      </span>
      <span className={tone === "light" ? "ml-1 rounded-chip bg-primary-tint px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[.06em] text-primary" : "ml-1 rounded-chip bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[.06em] text-text-on-dark"}>Em breve</span>
    </a>
  );
}
