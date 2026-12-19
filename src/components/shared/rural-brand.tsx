import Image from "next/image";
import nossaMark from "../../../public/landing/nossa-mark.png";

/** Verde-lima do logótipo oficial da NOSSA (amostrado de public/assets/logo_nossa_corte.webp). Só sobre azul. */
const NOSSA_LIME = "#9ac93e";

/**
 * Símbolo da NOSSA (decisão 156: voltam o logótipo e as cores da NOSSA, com o verde à frente). Mantém a forma
 * original, sem cantos acrescentados; sobre fundo escuro leva um contorno claro para se ver sobre o azul.
 */
export function RuralSymbol({ size = 40, tone = "onDark" }: { size?: number; tone?: "onDark" | "onLight" }) {
  return (
    <Image
      src={nossaMark}
      alt=""
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={tone === "onDark" ? "shrink-0 ring-1 ring-white/25" : "shrink-0"}
    />
  );
}

/**
 * Marca: símbolo da NOSSA + «NOSSA SEGUROS» como no logótipo + «Protecção Rural».
 * Sobre azul, «NOSSA» no verde-lima do logótipo; sobre branco, no verde escurecido (contraste AA).
 */
export function RuralBrand({ tone = "onDark", size = "md" }: { tone?: "onDark" | "onLight"; size?: "md" | "lg" }) {
  const dark = tone === "onDark";
  const lg = size === "lg";
  return (
    <span className="flex items-center gap-3">
      <RuralSymbol size={lg ? 48 : 38} tone={tone} />
      <span aria-hidden className={`w-px ${lg ? "h-10" : "h-8"} ${dark ? "bg-white/30" : "bg-border"}`} />
      <span className="flex flex-col leading-none">
        <span
          className={`whitespace-nowrap font-display font-extrabold tracking-[.02em] ${lg ? "text-[22px]" : "text-[18px]"} ${dark ? "" : "text-primary"}`}
          style={dark ? { color: NOSSA_LIME } : undefined}
        >
          NOSSA
        </span>
        <span className={`mt-0.5 whitespace-nowrap text-[9.5px] font-semibold tracking-[.32em] ${dark ? "text-white" : "text-primary-deep"}`}>
          SEGUROS
        </span>
        <span className={`mt-1 whitespace-nowrap text-[12px] font-semibold ${dark ? "text-text-on-dark" : "text-text-2"}`}>Protecção Rural</span>
      </span>
    </span>
  );
}
