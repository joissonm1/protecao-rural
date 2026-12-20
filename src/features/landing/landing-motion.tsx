"use client";

import { useEffect, useRef, useState, type ElementType, type ReactNode } from "react";
import Link from "next/link";
import { ArrowUp, Menu, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { nav } from "./copy";
import { NossaBrand } from "./landing-brand";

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

/** Aparece com subida e fade ao entrar no ecrã (decisão 119: movimento moderado). `delay` em ms para escalonar. */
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
    <Tag ref={ref} data-in={inView} className={cn("reveal", className)} style={{ "--d": `${Math.min(delay, 360)}ms` } as React.CSSProperties}>
      {children}
    </Tag>
  );
}

/**
 * Carrossel das instituições (decisões 118 e 173). Só anda quando está no ecrã e depois de a página carregar:
 * uma animação infinita obriga o compositor a desenhar a cada fotograma, e em PCs sem aceleração gráfica isso
 * competia com o primeiro desenho e com o scroll.
 */
export function Marquee({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [run, setRun] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced() || !("IntersectionObserver" in window)) return;
    let visible = false;
    let loaded = document.readyState === "complete";
    const sync = () => setRun(visible && loaded);
    const onLoad = () => {
      loaded = true;
      sync();
    };
    if (!loaded) window.addEventListener("load", onLoad, { once: true });
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    io.observe(el);
    return () => {
      io.disconnect();
      window.removeEventListener("load", onLoad);
    };
  }, []);
  return (
    <div ref={ref} className="landing-marquee-wrap overflow-hidden" aria-hidden>
      <div className="landing-marquee flex w-max items-center gap-14" data-run={run}>
        {children}
      </div>
    </div>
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

const Brand = () => <NossaBrand />;

/** Navegação: transparente sobre o hero, sólida e mais baixa depois de descer; menu móvel em ecrã inteiro. */
export function LandingNav({ sections }: { sections: string[] }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const openBtn = useRef<HTMLButtonElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);
  const active = useActiveSection(sections);

  // Âncoras internas com scroll suave sem criar entradas no histórico (o "voltar" do browser sai da landing
  // de uma vez, sem percorrer as secções) e sem scroll-behavior global, que animava o regresso (decisão 113).
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.('a[href^="#"]') as HTMLAnchorElement | null;
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return;
      const id = a.getAttribute("href")!.slice(1);
      const el = id ? document.getElementById(id) : null;
      if (!el) return;
      e.preventDefault();
      el.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });
      history.replaceState(history.state, "", `#${id}`);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  // Menu móvel acessível ao teclado: foco no "Fechar" ao abrir, Tab preso dentro do menu, Esc fecha e o foco volta ao botão.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    // Foco depois de o painel ficar visível (no mesmo ciclo ainda está "invisible" e o focus() falha).
    const returning = !open && wasOpen.current;
    wasOpen.current = open;
    const raf = requestAnimationFrame(() => {
      if (open) closeBtn.current?.focus();
      else if (returning) openBtn.current?.focus();
    });
    const onKey = (e: KeyboardEvent) => {
      if (!open) return;
      if (e.key === "Escape") setOpen(false);
      if (e.key === "Tab" && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-[background-color,border-color] duration-500 ease-out",
        // Sem backdrop-blur (decisão 173): com o fundo a 95% quase não se via, e desfocar o que passa por baixo
        // a cada scroll era o que mais pesava nos PCs lentos. A altura muda com a do bloco interior.
        scrolled ? "border-b border-white/10 bg-primary-deep/95 shadow-[0_10px_30px_-15px_rgba(0,17,43,.6)]" : "border-b border-transparent bg-transparent",
      )}
    >
      <div className={cn("mx-auto flex w-full max-w-[1240px] items-center justify-between gap-6 px-5 transition-[height] duration-500 sm:px-8", scrolled ? "h-16" : "h-[84px]")}>
        <Link prefetch={false} href="/" aria-label="NOSSA · Protecção Rural, início" className="group">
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
                      "relative whitespace-nowrap rounded-control px-3 py-2 transition-colors duration-200",
                      on ? "text-white" : "text-text-on-dark hover:text-white",
                    )}
                  >
                    {n.label}
                    {/* Barra da secção activa: cresce a partir do centro (0,25 s). */}
                    <span
                      aria-hidden
                      className={cn(
                        "absolute inset-x-3 -bottom-0.5 h-0.5 origin-center bg-accent transition-transform duration-[250ms] ease-out motion-reduce:transition-none",
                        on ? "scale-x-100" : "scale-x-0",
                      )}
                    />
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <Link prefetch={false} href="/entrar" className="whitespace-nowrap rounded-control px-3 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-white/10 hover:text-white">
            Portal da equipa
          </Link>
          <Link prefetch={false} href="/cliente/entrar?modo=entrar" className="whitespace-nowrap rounded-control px-4 py-2.5 text-[14px] font-semibold text-white ring-1 ring-white/40 transition-colors hover:bg-white/10 hover:text-white">
            Entrar
          </Link>
          <Link prefetch={false} href="/cliente/entrar" className="whitespace-nowrap rounded-control bg-accent px-4 py-2.5 text-[14px] font-semibold text-primary-deep transition-colors hover:bg-white hover:text-primary-deep">
            Criar conta
          </Link>
        </div>
        <button
          ref={openBtn}
          type="button"
          onClick={() => setOpen(true)}
          className="flex size-11 items-center justify-center rounded-control text-white ring-1 ring-white/20 lg:hidden"
          aria-label="Abrir o menu"
          aria-expanded={open}
        >
          <Menu className="size-5" aria-hidden />
        </button>
      </div>
    </header>

      {/* Menu móvel: fora do <header>. Se o header voltar a ter um filtro (ex.: backdrop-blur), passa a ser o bloco
          de contenção dos filhos "fixed" e o menu ficaria com a altura da barra (64 px). */}
      <div
        ref={panel}
        className={cn(
          "fixed inset-0 z-50 flex h-[100dvh] flex-col overflow-y-auto bg-primary-deep px-5 pb-[max(2rem,env(safe-area-inset-bottom))] transition-opacity duration-300 motion-reduce:transition-none lg:hidden",
          open ? "visible opacity-100" : "invisible opacity-0",
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
      >
        <div className="flex h-[84px] items-center justify-between">
          <Brand />
          <button ref={closeBtn} type="button" onClick={() => setOpen(false)} className="flex size-11 items-center justify-center rounded-control text-white ring-1 ring-white/20" aria-label="Fechar o menu">
            <X className="size-5" aria-hidden />
          </button>
        </div>
        <ul className="mt-6 flex flex-col">
          {nav.map((n, i) => (
            <li
              key={n.href}
              className={cn(
                "border-b border-white/10 transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none",
                open ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
              )}
              style={{ transitionDelay: open ? `${60 + i * 40}ms` : "0ms" }}
            >
              <a href={n.href} onClick={() => setOpen(false)} className="flex items-baseline gap-4 py-4 font-display text-2xl font-extrabold text-white">
                <span className="text-small font-semibold tabular-nums text-text-on-dark">0{i + 2}</span>
                {n.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-auto grid gap-3">
          <Link prefetch={false} href="/cliente/entrar" onClick={() => setOpen(false)} className="rounded-control bg-accent px-4 py-3.5 text-center font-semibold text-primary-deep">
            Criar conta de agricultor
          </Link>
          <Link prefetch={false} href="/cliente/entrar?modo=entrar" onClick={() => setOpen(false)} className="rounded-control px-4 py-3.5 text-center font-semibold text-white ring-1 ring-white/40">
            Entrar como agricultor
          </Link>
          <Link prefetch={false} href="/entrar" onClick={() => setOpen(false)} className="rounded-control px-4 py-3.5 text-center font-semibold text-white ring-1 ring-white/25">
            Portal da equipa
          </Link>

        </div>
      </div>
    </>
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
                    "text-caption font-semibold tabular-nums transition-opacity duration-200",
                    on ? "text-primary opacity-100" : "text-text-3 opacity-0 group-hover:opacity-100",
                  )}
                >
                  {i.n} · {i.label}
                </span>
                <span className={cn("h-px transition-[width] duration-200", on ? "w-10 bg-primary" : "w-5 bg-text-3/50 group-hover:w-8")} />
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
          <span className="flex-1 font-display text-[18px] font-bold text-primary transition-colors group-hover:text-primary-hover">{q}</span>
          <span
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-control border transition-transform duration-200",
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
        aria-hidden={!open}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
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
      <span className="flex size-10 items-center justify-center rounded-control ring-1 ring-white/25 transition-colors duration-200 group-hover:bg-white group-hover:text-primary-deep">
        <ArrowUp className="size-4" aria-hidden />
      </span>
    </a>
  );
}

export { Brand };
