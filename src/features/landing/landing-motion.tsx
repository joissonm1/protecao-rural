"use client";

import { useEffect, useRef, useState, type ElementType, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUp, Menu, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { nav } from "./copy";

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Marca `data-in` quando o elemento entra no ecrã (uma vez). */
function useInView<T extends Element>(margin = "0px 0px -12% 0px") {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced() || !("IntersectionObserver" in window)) {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: margin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [margin]);
  return [ref, inView] as const;
}

/** Aparece com subida, fade e desfoque ao entrar no ecrã. `delay` em ms para escalonar. */
export function Reveal({
  as: Tag = "div",
  delay = 0,
  className,
  children,
}: {
  as?: ElementType;
  delay?: number;
  className?: string;
  children: ReactNode;
}) {
  const [ref, inView] = useInView<HTMLElement>();
  return (
    <Tag ref={ref} data-in={inView} className={cn("reveal", className)} style={{ "--d": `${delay}ms` } as React.CSSProperties}>
      {children}
    </Tag>
  );
}

/** Linha que se desenha da esquerda para a direita. */
export function DrawLine({ className }: { className?: string }) {
  const [ref, inView] = useInView<HTMLSpanElement>();
  return <span ref={ref} data-in={inView} aria-hidden className={cn("reveal-line block", className)} />;
}

/** Número que conta até ao valor quando aparece. */
export function CountUp({ value, className }: { value: number; className?: string }) {
  const [ref, inView] = useInView<HTMLSpanElement>();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (reduced()) {
      setN(value);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = Math.min((t - t0) / 1400, 1);
      setN(Math.round(value * (1 - Math.pow(1 - k, 4))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value]);
  return (
    <span ref={ref} className={className} aria-label={String(value)}>
      <span aria-hidden>{inView ? n : 0}</span>
    </span>
  );
}

/** Secção visível agora (para a navegação e o índice lateral). */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState<string | null>(null);
  const key = ids.join("|");
  useEffect(() => {
    const els = key
      .split("|")
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [key]);
  return active;
}

function Brand() {
  return (
    <span className="flex items-center gap-2.5">
      <span className="flex size-9 items-center justify-center rounded-control bg-white/10 ring-1 ring-white/20 transition-colors group-hover:bg-white/15">
        <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
          <path d="M12 2.5 4 5.6v6.1c0 4.9 3.4 8.6 8 9.8 4.6-1.2 8-4.9 8-9.8V5.6L12 2.5Z" fill="none" stroke="currentColor" strokeWidth="1.75" className="text-white" />
          <path d="M12 7.5c1.9 2.3 2.9 4 2.9 5.3a2.9 2.9 0 1 1-5.8 0c0-1.3 1-3 2.9-5.3Z" className="fill-accent" />
        </svg>
      </span>
      <span className="leading-[1.1]">
        <span className="block font-display text-[15px] font-extrabold tracking-[.04em] text-white">NOSSA</span>
        <span className="block text-caption font-semibold text-text-on-dark">Protecção Rural</span>
      </span>
    </span>
  );
}

/** Navegação: transparente sobre o hero, sólida e mais baixa depois de descer; menu móvel em ecrã inteiro. */
export function LandingNav({ sections }: { sections: string[] }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const active = useActiveSection(sections);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-[background-color,backdrop-filter,border-color,height] duration-500 ease-out",
        scrolled ? "border-b border-white/10 bg-primary-deep/95 shadow-[0_10px_30px_-15px_rgba(0,17,43,.6)] backdrop-blur-xl" : "border-b border-transparent bg-transparent",
      )}
    >
      <div className={cn("mx-auto flex w-full max-w-[1240px] items-center justify-between gap-6 px-5 transition-[height] duration-500 sm:px-8", scrolled ? "h-16" : "h-[84px]")}>
        <Link href="/" aria-label="NOSSA · Protecção Rural, início" className="group">
          <Brand />
        </Link>
        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex items-center gap-1 text-[14px] font-medium">
            {nav.map((n) => {
              const on = active === n.href.slice(1);
              return (
                <li key={n.href}>
                  <a
                    href={n.href}
                    aria-current={on ? "true" : undefined}
                    className={cn(
                      "relative rounded-chip px-3.5 py-2 transition-colors duration-300",
                      on ? "bg-white/10 text-white" : "text-text-on-dark hover:text-white",
                    )}
                  >
                    {n.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <Link href="/entrar" className="rounded-control px-4 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-white/10">
            Entrar
          </Link>
          <Link
            href="/cliente/entrar"
            className="group/cta inline-flex items-center gap-2 rounded-control bg-accent px-4 py-2.5 text-[14px] font-bold text-primary-hover shadow-[0_8px_24px_-8px_rgba(0,200,0,.6)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-10px_rgba(0,200,0,.7)]"
          >
            Proteger a minha lavra
            <ArrowRight className="size-4 transition-transform duration-300 group-hover/cta:translate-x-0.5" aria-hidden />
          </Link>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex size-11 items-center justify-center rounded-control text-white ring-1 ring-white/20 lg:hidden"
          aria-label="Abrir o menu"
          aria-expanded={open}
        >
          <Menu className="size-5" aria-hidden />
        </button>
      </div>

      {/* Menu móvel */}
      <div
        className={cn(
          "fixed inset-0 z-50 flex flex-col bg-primary-deep px-5 pb-8 transition-[opacity,visibility] duration-500 lg:hidden",
          open ? "visible opacity-100" : "invisible opacity-0",
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
      >
        <div className="flex h-[84px] items-center justify-between">
          <Brand />
          <button type="button" onClick={() => setOpen(false)} className="flex size-11 items-center justify-center rounded-control text-white ring-1 ring-white/20" aria-label="Fechar o menu">
            <X className="size-5" aria-hidden />
          </button>
        </div>
        <ul className="mt-6 flex flex-col">
          {nav.map((n, i) => (
            <li
              key={n.href}
              className={cn("border-b border-white/10 transition-all duration-500", open ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0")}
              style={{ transitionDelay: open ? `${80 + i * 50}ms` : "0ms" }}
            >
              <a href={n.href} onClick={() => setOpen(false)} className="flex items-baseline gap-4 py-4 font-display text-2xl font-extrabold text-white">
                <span className="text-small font-semibold tabular-nums text-text-on-dark">0{i + 2}</span>
                {n.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-auto grid gap-3">
          <Link href="/entrar" onClick={() => setOpen(false)} className="rounded-control px-4 py-3.5 text-center font-semibold text-white ring-1 ring-white/25">
            Entrar
          </Link>
          <Link href="/cliente/entrar" onClick={() => setOpen(false)} className="rounded-control bg-accent px-4 py-3.5 text-center font-bold text-primary-hover">
            Proteger a minha lavra
          </Link>
        </div>
      </div>
    </header>
  );
}

/** Índice lateral (desktop largo): número da secção actual e progresso, ao estilo editorial. */
export function SectionRail({ items }: { items: { id: string; n: string; label: string }[] }) {
  const ids = items.map((i) => i.id);
  const active = useActiveSection(ids);
  return (
    <nav aria-label="Secções" className="fixed right-6 top-1/2 z-30 hidden -translate-y-1/2 2xl:block">
      <ol className="flex flex-col items-end gap-3">
        {items.map((i) => {
          const on = active === i.id;
          return (
            <li key={i.id}>
              <a href={`#${i.id}`} className="group flex items-center gap-3" aria-label={`${i.n} ${i.label}`}>
                <span
                  className={cn(
                    "text-caption font-semibold tabular-nums transition-all duration-300",
                    on ? "text-primary opacity-100" : "text-text-3 opacity-0 group-hover:opacity-100",
                  )}
                >
                  {i.n} · {i.label}
                </span>
                <span className={cn("h-px transition-all duration-500", on ? "w-10 bg-primary" : "w-5 bg-text-3/50 group-hover:w-8")} />
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Pergunta com abertura suave (altura animada). */
export function FaqItem({ q, a, index }: { q: string; a: string; index: number }) {
  const [open, setOpen] = useState(index === 0);
  const id = `faq-${index}`;
  return (
    <div className="border-b border-border">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((v) => !v)}
          className="group flex w-full items-center gap-5 py-6 text-left"
        >
          <span className="text-small font-semibold tabular-nums text-text-3">0{index + 1}</span>
          <span className="flex-1 font-display text-[18px] font-bold text-primary transition-colors group-hover:text-primary-hover">{q}</span>
          <span
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-chip border transition-all duration-500",
              open ? "rotate-45 border-primary bg-primary text-white" : "border-border text-primary group-hover:border-primary",
            )}
          >
            <Plus className="size-4" aria-hidden />
          </span>
        </button>
      </h3>
      <div
        id={id}
        role="region"
        className={cn("grid transition-[grid-template-rows,opacity] duration-500 ease-out", open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}
      >
        <div className="overflow-hidden">
          <p className="max-w-[620px] pb-6 pl-10 text-body leading-relaxed text-text-2">{a}</p>
        </div>
      </div>
    </div>
  );
}

export function BackToTop() {
  return (
    <a
      href="#topo"
      className="group inline-flex items-center gap-3 text-small font-semibold text-white"
    >
      Voltar ao topo
      <span className="flex size-10 items-center justify-center rounded-chip ring-1 ring-white/25 transition-all duration-300 group-hover:-translate-y-1 group-hover:bg-white group-hover:text-primary-deep">
        <ArrowUp className="size-4" aria-hidden />
      </span>
    </a>
  );
}

export { Brand };
