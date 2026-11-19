import Image from "next/image";
import nossaMark from "../../../public/landing/nossa-mark.png";

const SHIELD = "M150 8 22 54v104c0 92 54 160 128 194 74-34 128-102 128-194V54L150 8Z";
const LAYERS = 8;

/**
 * Escudo da agricultura (SPEC §5.2, decisão 112): CSS 3D com camadas SVG em translateZ (espessura),
 * frente em gradiente azul NOSSA, massango e gota de chuva ao centro e o símbolo da NOSSA no topo.
 * Sem WebGL; parado com prefers-reduced-motion.
 */
export function Shield3D({ className }: { className?: string }) {
  return (
    <div
      className={className}
      role="img"
      aria-label="Escudo da Protecção Rural: massango e uma gota de chuva, com o símbolo da NOSSA Seguros"
    >
      <div className="relative mx-auto w-[220px] sm:w-[300px]" style={{ perspective: "1200px" }}>
        <div aria-hidden className="absolute -inset-16 rounded-full bg-accent/20 blur-[80px]" />
        <div className="landing-floaty">
          <div className="landing-sway relative aspect-[300/360]">
            {Array.from({ length: LAYERS }, (_, i) => (
              <svg
                key={i}
                viewBox="0 0 300 360"
                aria-hidden
                className="absolute inset-0 size-full"
                style={{ transform: `translateZ(${-(i + 1) * 3.5}px)` }}
              >
                <path d={SHIELD} fill={i < 3 ? "#0a2e5c" : "#00183a"} />
              </svg>
            ))}
            <svg viewBox="0 0 300 360" aria-hidden className="absolute inset-0 size-full drop-shadow-[0_30px_40px_rgba(0,0,0,.45)]">
              <defs>
                <linearGradient id="sh-face" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#1d5aa8" />
                  <stop offset=".55" stopColor="#003573" />
                  <stop offset="1" stopColor="#00214a" />
                </linearGradient>
                <linearGradient id="sh-rim" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#8fb4e6" />
                  <stop offset="1" stopColor="#2e5e9c" />
                </linearGradient>
                <linearGradient id="sh-shine" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#fff" stopOpacity=".28" />
                  <stop offset="1" stopColor="#fff" stopOpacity="0" />
                </linearGradient>
                <clipPath id="sh-clip">
                  <path d={SHIELD} />
                </clipPath>
              </defs>
              <path d={SHIELD} fill="url(#sh-face)" stroke="url(#sh-rim)" strokeWidth="6" />
              <g clipPath="url(#sh-clip)">
                <path d="M0 0h300v150C210 120 90 120 0 160Z" fill="url(#sh-shine)" />
                {/* Campo ao fundo */}
                <path d="M22 262c60-22 196-22 256 0v120H22Z" fill="#2f6b3a" opacity=".55" />
                <path d="M22 286c70-16 186-16 256 0v100H22Z" fill="#2f6b3a" opacity=".75" />
              </g>
              {/* Gota de chuva */}
              <path d="M150 98c20 26 31 45 31 60a31 31 0 1 1-62 0c0-15 11-34 31-60Z" fill="#2b7bd8" stroke="#8fb4e6" strokeWidth="2" />
              <path d="M138 162a14 14 0 0 0 14 13" stroke="#fff" strokeOpacity=".7" strokeWidth="4" strokeLinecap="round" fill="none" />
              {/* Massango (espiga) */}
              <path d="M150 300V200" stroke="#00c800" strokeWidth="5" strokeLinecap="round" />
              <path d="M150 262c-26-4-40-20-46-38 22 2 38 14 46 38ZM150 248c26-4 40-20 46-38-22 2-38 14-46 38Z" fill="#00c800" />
              {Array.from({ length: 6 }, (_, i) => (
                <ellipse key={i} cx={150 + (i % 2 ? 7 : -7)} cy={206 + i * 8} rx="7" ry="5" fill="#e3fae5" opacity=".95" />
              ))}
            </svg>
            {/* Símbolo da NOSSA no topo do escudo */}
            <div className="absolute left-1/2 top-[7%] -translate-x-1/2" style={{ transform: "translateX(-50%) translateZ(2px)" }}>
              <Image src={nossaMark} alt="" width={44} height={44} className="size-9 rounded-[8px] ring-2 ring-white/70 sm:size-11" />
            </div>
          </div>
        </div>
        <div aria-hidden className="landing-shadow mx-auto mt-6 h-5 w-2/3 rounded-[50%] bg-black/50 blur-md" />
      </div>
    </div>
  );
}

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
