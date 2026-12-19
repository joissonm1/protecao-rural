/**
 * Símbolo e marca da Protecção Rural na landing (decisões 147 e 148): o mesmo da app (gota com a espiga de
 * massango). A NOSSA aparece como selo («um produto NOSSA Seguros»), não como a marca principal.
 */
export function RuralSymbol({ size = 40, tone = "onDark" }: { size?: number; tone?: "onDark" | "onLight" }) {
  const drop = tone === "onDark" ? "#e8b04a" : "#1e4d2b";
  const ink = tone === "onDark" ? "#1e4d2b" : "#e8b04a";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden focusable="false">
      <path d="M32 4C32 4 12 27 12 41a20 20 0 0 0 40 0C52 27 32 4 32 4Z" fill={drop} />
      <path d="M32 38c0 6-1 11-3.5 16" stroke={ink} strokeWidth={2.6} fill="none" strokeLinecap="round" />
      <path d="M30.6 47c-4.5-.4-8.2-2.6-10.1-6.4 4.6-.6 8.4 1.6 10.1 6.4Z" fill={ink} />
      <rect x={27} y={13} width={10} height={25} rx={5} fill={ink} />
      <circle cx="28.8" cy="16.6" r="1.05" fill={drop} />
      <circle cx="32" cy="16.6" r="1.05" fill={drop} />
      <circle cx="35.2" cy="16.6" r="1.05" fill={drop} />
      <circle cx="30.4" cy="19.35" r="1.05" fill={drop} />
      <circle cx="33.6" cy="19.35" r="1.05" fill={drop} />
      <circle cx="28.8" cy="22.1" r="1.05" fill={drop} />
      <circle cx="32" cy="22.1" r="1.05" fill={drop} />
      <circle cx="35.2" cy="22.1" r="1.05" fill={drop} />
      <circle cx="30.4" cy="24.85" r="1.05" fill={drop} />
      <circle cx="33.6" cy="24.85" r="1.05" fill={drop} />
      <circle cx="28.8" cy="27.6" r="1.05" fill={drop} />
      <circle cx="32" cy="27.6" r="1.05" fill={drop} />
      <circle cx="35.2" cy="27.6" r="1.05" fill={drop} />
      <circle cx="30.4" cy="30.35" r="1.05" fill={drop} />
      <circle cx="33.6" cy="30.35" r="1.05" fill={drop} />
      <circle cx="28.8" cy="33.1" r="1.05" fill={drop} />
      <circle cx="32" cy="33.1" r="1.05" fill={drop} />
      <circle cx="35.2" cy="33.1" r="1.05" fill={drop} />
    </svg>
  );
}

/** Marca: símbolo + «Protecção Rural» + selo. `tone="onLight"` sobre areia. */
export function RuralBrand({ tone = "onDark", size = "md" }: { tone?: "onDark" | "onLight"; size?: "md" | "lg" }) {
  const dark = tone === "onDark";
  return (
    <span className="flex items-center gap-3">
      <RuralSymbol size={size === "lg" ? 48 : 38} tone={tone} />
      <span className="flex flex-col leading-none">
        <span className={`font-display font-extrabold tracking-[-.02em] ${size === "lg" ? "text-[24px]" : "text-[19px]"} ${dark ? "text-white" : "text-primary"}`}>
          Protecção Rural
        </span>
        <span className={`mt-1 text-[12px] font-semibold ${dark ? "text-text-on-dark" : "text-text-2"}`}>um produto NOSSA Seguros</span>
      </span>
    </span>
  );
}
