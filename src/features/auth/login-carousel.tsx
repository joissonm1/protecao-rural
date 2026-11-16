"use client";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type Slide = { title: string; text: string };

const SLIDES: Slide[] = [
  {
    title: "Seguro paramétrico de seca para o massango do Cunene",
    text: "Configure o produto, acompanhe a carteira e as fontes de dados, e decida os casos que o sistema não resolve sozinho.",
  },
  {
    title: "Acompanhe a chuva e a carteira",
    text: "A chuva medida por satélite, as apólices e os pagamentos ficam num só painel, por produto e por localidade.",
  },
  {
    title: "Decida as excepções com evidência",
    text: "Quando as fontes divergem, o sistema não paga sozinho: o Operador decide e a decisão fica na auditoria.",
  },
];

const INTERVAL_MS = 5000;

/** Onboarding do login: muda sozinho, pára com o rato ou o foco em cima e respeita "reduzir movimento". */
export function LoginCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const auto = !paused && !reduced;
  useEffect(() => {
    if (!auto) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % SLIDES.length), INTERVAL_MS);
    return () => clearTimeout(t);
  }, [auto, index]);

  return (
    <div
      className="flex max-w-[560px] flex-col gap-4"
      role="region"
      aria-roledescription="carrossel"
      aria-label="Apresentação do portal"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="grid" aria-live={auto ? "off" : "polite"}>
        {SLIDES.map((s, i) => (
          <div
            key={s.title}
            aria-hidden={i !== index}
            className={cn(
              "col-start-1 row-start-1 flex flex-col gap-2 transition-opacity duration-500",
              i === index ? "opacity-100" : "pointer-events-none opacity-0",
            )}
          >
            <h1 className="text-[32px] leading-[1.15] font-bold text-white">{s.title}</h1>
            <p className="text-[16px] leading-[1.55] text-white">{s.text}</p>
          </div>
        ))}
      </div>

      <div className="flex items-center" role="group" aria-label="Escolher apresentação">
        {SLIDES.map((s, i) => (
          <button
            key={s.title}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`Apresentação ${i + 1} de ${SLIDES.length}`}
            aria-current={i === index ? "true" : undefined}
            className="flex h-10 cursor-pointer items-center px-1"
          >
            <span
              className={cn(
                "h-2 rounded-full transition-all",
                i === index ? "w-9 bg-white" : "w-2 bg-white/50 hover:bg-white/80",
              )}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
