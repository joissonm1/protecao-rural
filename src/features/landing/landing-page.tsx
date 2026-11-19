import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CloudRain,
  FileSearch,
  Handshake,
  MessageCircle,
  Phone,
  Satellite,
  ShieldCheck,
  Smartphone,
  Sprout,
  Users,
  Wallet,
} from "lucide-react";
import heroImg from "../../../public/landing/hero.jpg";
import { faq, manifesto, partners, problem, steps, ticker, trust } from "./copy";
import { LandingHistory, LandingProducts, LandingSimulator } from "./landing-live";
import { BackToTop, Brand, CountUp, DrawLine, FaqItem, LandingNav, Reveal, SectionRail } from "./landing-motion";

const container = "mx-auto w-full max-w-[1240px] px-5 sm:px-8";
const card =
  "rounded-card border border-border bg-surface transition-all duration-500 ease-out hover:-translate-y-1 hover:border-primary/30 hover:shadow-card-hover";

const rail = [
  { id: "topo", n: "00", label: "Início" },
  { id: "problema", n: "01", label: "O problema" },
  { id: "como", n: "02", label: "Como funciona" },
  { id: "protecoes", n: "03", label: "Protecções" },
  { id: "simular", n: "04", label: "Simular" },
  { id: "confianca", n: "05", label: "Confiança" },
  { id: "parceiros", n: "06", label: "Parceiros" },
  { id: "canais", n: "07", label: "Canais" },
  { id: "perguntas", n: "08", label: "Perguntas" },
];

const d = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

function SectionHead({ n, label, title, lead, dark = false }: { n: string; label: string; title: React.ReactNode; lead?: string; dark?: boolean }) {
  return (
    <header className="max-w-[760px]">
      <Reveal className={`flex items-center gap-4 text-small font-semibold uppercase tracking-[.14em] ${dark ? "text-text-on-dark" : "text-text-2"}`}>
        <span className="tabular-nums">{n}</span>
        <DrawLine className={`h-px w-12 ${dark ? "bg-white/30" : "bg-primary/30"}`} />
        {label}
      </Reveal>
      <Reveal as="h2" delay={80} className={`mt-5 font-display text-[32px] font-extrabold leading-[1.06] tracking-[-.025em] sm:text-[48px] ${dark ? "text-white" : "text-primary"}`}>
        {title}
      </Reveal>
      {lead ? (
        <Reveal as="p" delay={160} className={`mt-5 text-[17px] leading-relaxed ${dark ? "text-text-on-dark" : "text-text-2"}`}>
          {lead}
        </Reveal>
      ) : null}
    </header>
  );
}

function PrimaryCta({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      className="group inline-flex min-h-[52px] items-center justify-center gap-2.5 whitespace-nowrap rounded-control bg-accent px-7 font-bold text-primary-hover shadow-[0_10px_30px_-10px_rgba(0,200,0,.65)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-12px_rgba(0,200,0,.75)]"
    >
      {children}
      <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
    </a>
  );
}

function GhostCta({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      className="inline-flex min-h-[52px] items-center justify-center whitespace-nowrap rounded-control px-7 font-semibold text-white ring-1 ring-white/30 backdrop-blur-sm transition-all duration-300 hover:bg-white/10 hover:ring-white/50"
    >
      {children}
    </a>
  );
}

const glass = "rounded-2xl bg-white/10 p-5 text-white shadow-[0_30px_60px_-20px_rgba(0,0,0,.5)] ring-1 ring-white/20 backdrop-blur-xl";

/** Landing pública (SPEC §5). Hero com fotografia (decisão 109); movimento e detalhe editorial (decisão 111). */
export function LandingPage() {
  return (
    <div className="landing-root bg-bg text-text">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-control focus:bg-surface focus:px-4 focus:py-2">
        Saltar para o conteúdo
      </a>
      <LandingNav sections={rail.map((r) => r.id)} />
      <SectionRail items={rail} />

      <main id="conteudo">
        {/* Hero */}
        <section id="topo" className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-primary-deep">
          <div className="landing-kenburns absolute inset-0 -z-20">
            <Image src={heroImg} alt="Agricultora numa lavra de massango ao pôr do sol" fill priority placeholder="blur" sizes="100vw" className="object-cover object-[70%_center]" />
          </div>
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-primary-deep via-primary-deep/75 to-transparent max-lg:via-primary-deep/80 max-lg:to-primary-deep/50" />
          <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-primary-deep/70 to-transparent" />
          <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-56 bg-gradient-to-t from-primary-deep to-transparent" />

          <div className={`${container} flex flex-1 items-center pb-16 pt-[128px]`}>
            <div className="grid w-full items-center gap-12 lg:grid-cols-[1.35fr_1fr]">
              <div className="max-w-[720px]">
                <span className="landing-rise inline-flex items-center gap-2 rounded-chip bg-white/10 px-3.5 py-1.5 text-small font-semibold text-white ring-1 ring-white/20 backdrop-blur" style={d(150)}>
                  <span className="relative flex size-2">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60 motion-reduce:hidden" />
                    <span className="relative inline-flex size-2 rounded-full bg-accent" />
                  </span>
                  Piloto 2026/27 · Cunene · massango
                </span>
                <h1 className="landing-rise mt-7 font-display text-[42px] font-extrabold leading-[1.02] tracking-[-.03em] text-white sm:text-[56px] xl:text-[62px]" style={d(280)}>
                  Quando a chuva falha, o seguro{" "}
                  <span className="whitespace-nowrap bg-gradient-to-r from-accent to-[#7cf07c] bg-clip-text text-transparent">paga sozinho.</span>
                </h1>
                <p className="landing-rise mt-7 max-w-[540px] text-[17px] leading-relaxed text-text-on-dark sm:text-lg" style={d(520)}>
                  Protecção da colheita contra a seca para os agricultores do Cunene. Medimos a chuva por satélite, confirmamos com outra fonte e, se
                  faltar, o pagamento chega ao seu telemóvel. Sem peritagem, sem papéis.
                </p>
                <div className="landing-rise mt-9 flex flex-col gap-3 sm:flex-row" style={d(640)}>
                  <PrimaryCta href="#simular">Simular o meu seguro</PrimaryCta>
                  <GhostCta href="#como">Ver como funciona</GhostCta>
                </div>
                <ul className="landing-rise mt-10 flex flex-wrap gap-x-8 gap-y-3 text-[15px] text-white" style={d(760)}>
                  {["Sem peritagem", "Paga no telemóvel", "Regras públicas"].map((t) => (
                    <li key={t} className="flex items-center gap-2">
                      <BadgeCheck className="size-5 shrink-0 text-accent" aria-hidden /> {t}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Cartões de vidro sobre a fotografia (SPEC §5.2) */}
              <div
                className="landing-rise relative hidden h-[440px] lg:block"
                style={d(900)}
                role="img"
                aria-label="Exemplo: chuva desde 1 de Dezembro, pagamento confirmado no telemóvel e duas fontes verificadas."
              >
                <div className={`landing-bob absolute right-[36%] top-4 w-64 ${glass}`}>
                  <div className="flex items-center gap-2 text-caption font-semibold uppercase tracking-[.08em] text-text-on-dark">
                    <CloudRain className="size-4" aria-hidden /> Chuva desde 1/12
                  </div>
                  <div className="mt-2 font-display text-[34px] font-extrabold leading-none tabular-nums">142 mm</div>
                  <div className="mt-3 h-1.5 rounded-chip bg-white/15">
                    <div className="h-full w-[46%] rounded-chip bg-gradient-to-r from-chart-rain to-[#7fb5f5]" />
                  </div>
                  <div className="mt-2 flex justify-between text-caption text-text-on-dark">
                    <span>até hoje</span>
                    <span>limite 310 mm</span>
                  </div>
                </div>
                <div className={`landing-bob-slow absolute bottom-20 right-[48%] w-64 ${glass}`}>
                  <div className="flex items-center gap-2 text-caption font-semibold uppercase tracking-[.08em] text-text-on-dark">
                    <Wallet className="size-4" aria-hidden /> Pago no telemóvel
                  </div>
                  <div className="mt-2 font-display text-[34px] font-extrabold leading-none tabular-nums">38 880 Kz</div>
                  <div className="mt-3 flex items-center gap-1.5 text-caption font-semibold text-accent">
                    <BadgeCheck className="size-4" aria-hidden /> Confirmado · SMS enviado
                  </div>
                </div>
                <div className="landing-bob absolute bottom-0 right-[6%] flex items-center gap-3 rounded-chip bg-white/10 px-4 py-3 text-small font-semibold text-white ring-1 ring-white/20 backdrop-blur-xl">
                  <Satellite className="size-4 text-accent" aria-hidden /> Satélite ✓ · Estação ✓
                </div>
              </div>
            </div>
          </div>

          <a
            href="#problema"
            className="absolute bottom-[92px] left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 text-caption font-semibold uppercase tracking-[.2em] text-text-on-dark md:flex"
            aria-label="Descer para o conteúdo"
          >
            Descer
            <span className="relative h-10 w-px overflow-hidden bg-white/15">
              <span className="landing-cue absolute inset-0 bg-white" />
            </span>
          </a>

          <div className="border-y border-white/10 bg-primary-deep/70 py-5 backdrop-blur" aria-label={ticker.join(" · ")}>
            <div className="overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]" aria-hidden>
              <div className="landing-marquee flex w-max gap-12 whitespace-nowrap font-display text-[15px] font-bold uppercase tracking-[.12em] text-text-on-dark">
                {[...ticker, ...ticker, ...ticker, ...ticker].map((t, i) => (
                  <span key={i} className="flex items-center gap-12">
                    {t}
                    <svg viewBox="0 0 12 12" className="size-2.5 fill-accent" aria-hidden>
                      <path d="M6 0l1.6 4.4L12 6l-4.4 1.6L6 12l-1.6-4.4L0 6l4.4-1.6z" />
                    </svg>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 01 · O problema */}
        <section id="problema" className="scroll-mt-16 py-24 sm:py-32">
          <div className={container}>
            <SectionHead
              n="01"
              label="O problema"
              title={<>Uma seca leva a colheita de um ano. <span className="text-secondary">E a de muitas famílias.</span></>}
              lead="No Cunene, o massango depende só da chuva. Quando ela falha, o agricultor perde a colheita e não tem como recomeçar. Os seguros tradicionais não chegam lá: a vistoria custa mais do que o seguro."
            />
            <div className="mt-16 grid border-t border-border md:grid-cols-3">
              {problem.map((p, i) => (
                <Reveal key={p.label} delay={i * 120} as="figure" className="border-b border-border py-10 md:border-b-0 md:border-r md:px-10 md:first:pl-0 md:last:border-r-0">
                  <CountUp value={Number(p.value)} className="font-display text-[88px] font-extrabold leading-none tracking-[-.04em] tabular-nums text-primary" />
                  <p className="mt-4 max-w-[280px] text-[17px] font-semibold leading-snug">{p.label}</p>
                  <figcaption className="mt-4 text-caption leading-relaxed text-text-2">Fonte: {p.source}</figcaption>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Manifesto (linhas que aparecem ao descer, ao estilo editorial) */}
        <section aria-label="O que defendemos" className="bg-primary-deep py-24 sm:py-32">
          <div className={container}>
            <div className="max-w-[1000px] font-display text-[28px] font-extrabold leading-[1.18] tracking-[-.02em] sm:text-[44px]">
              {manifesto.map((line, i) => (
                <Reveal key={line} delay={i * 140} as="p" className={i % 2 ? "text-white" : "text-white/35"}>
                  {line}
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 02 · Como funciona */}
        <section id="como" className="scroll-mt-16 bg-surface py-24 sm:py-32">
          <div className={container}>
            <SectionHead n="02" label="Como funciona" title="Quatro passos, nenhum papel." lead="Do registo da lavra ao pagamento, tudo acontece no telemóvel. Se não tiver smartphone, o menu USSD faz o mesmo." />
            <div className="relative mt-16">
              <DrawLine className="absolute left-0 right-0 top-[22px] hidden h-px bg-gradient-to-r from-primary via-primary/40 to-accent lg:block" />
              <ol className="relative grid gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
                {steps.map((s, i) => (
                  <Reveal as="li" key={s.title} delay={i * 140}>
                    <span className="relative flex size-11 items-center justify-center rounded-chip bg-primary font-display text-base font-extrabold tabular-nums text-white ring-8 ring-surface">
                      {i + 1}
                    </span>
                    <h3 className="mt-6 font-display text-xl font-extrabold text-primary">{s.title}</h3>
                    <p className="mt-2 text-body leading-relaxed text-text-2">{s.text}</p>
                  </Reveal>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* 03 · Protecções */}
        <section id="protecoes" className="scroll-mt-16 py-24 sm:py-32">
          <div className={container}>
            <SectionHead n="03" label="Protecções" title="Um produto, várias protecções." lead="A plataforma é parametrizável: cultura, região e direcção do risco são definidas pela NOSSA em cada produto." />
            <Reveal delay={120} className="mt-14">
              <LandingProducts />
            </Reveal>
          </div>
        </section>

        {/* 04 · Simular */}
        <section id="simular" className="relative isolate scroll-mt-16 overflow-hidden bg-primary-deep py-24 sm:py-32">
          <div aria-hidden className="absolute -right-48 -top-48 -z-10 size-[620px] rounded-full bg-chart-rain/25 blur-[120px]" />
          <div aria-hidden className="absolute -bottom-56 -left-40 -z-10 size-[520px] rounded-full bg-accent/10 blur-[120px]" />
          <div
            aria-hidden
            className="absolute inset-0 -z-10 opacity-[.07] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_75%)]"
          />
          <div className={`${container} grid items-center gap-14 lg:grid-cols-2`}>
            <div>
              <SectionHead
                dark
                n="04"
                label="Simular"
                title="Veja quanto paga e quanto pode receber."
                lead="Escolha o capital e mexa na chuva. O cálculo é o mesmo que a plataforma usa para decidir: público e explicável."
              />
              <ul className="mt-10 grid gap-4 text-[15px] text-text-on-dark">
                {["O patrocinador paga uma parte do prémio.", "Quanto menos chover abaixo do limite, mais recebe.", "Valores em Kz inteiros, sem letras pequenas."].map((t, i) => (
                  <Reveal as="li" key={t} delay={220 + i * 100} className="flex gap-3">
                    <BadgeCheck className="size-5 shrink-0 text-accent" aria-hidden /> {t}
                  </Reveal>
                ))}
              </ul>
            </div>
            <Reveal delay={150}>
              <LandingSimulator />
            </Reveal>
          </div>
        </section>

        {/* 05 · Confiança */}
        <section id="confianca" className="scroll-mt-16 py-24 sm:py-32">
          <div className={container}>
            <SectionHead n="05" label="Confiança" title="Regras claras. Dados que se podem verificar." />
            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {trust.map((t, i) => {
                const Icon = [Satellite, ShieldCheck, FileSearch, MessageCircle][i];
                return (
                  <Reveal key={t.title} delay={i * 100} className={`${card} group p-7`}>
                    <span className="flex size-12 items-center justify-center rounded-tile bg-primary-tint text-primary transition-colors duration-500 group-hover:bg-primary group-hover:text-white">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <h3 className="mt-6 font-display text-lg font-extrabold text-primary">{t.title}</h3>
                    <p className="mt-2 text-body leading-relaxed text-text-2">{t.text}</p>
                  </Reveal>
                );
              })}
            </div>
            <div className="mt-6 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
              <Reveal>
                <LandingHistory />
              </Reveal>
              <Reveal delay={120} className="rounded-card border border-border bg-surface p-7">
                <h3 className="font-display text-lg font-extrabold text-primary">Risco de base, dito às claras</h3>
                <table className="mt-5 w-full border-separate border-spacing-1.5 text-center text-small">
                  <thead>
                    <tr>
                      <th className="sr-only">Decisão</th>
                      <th className="pb-1 font-semibold text-text-2">Com perda</th>
                      <th className="pb-1 font-semibold text-text-2">Sem perda</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th className="pr-2 text-left font-semibold text-text-2">Paga</th>
                      <td className="rounded-control bg-success-bg p-3.5 font-semibold text-success-fg">Acerto</td>
                      <td className="rounded-control bg-warning-bg p-3.5 font-semibold text-warning-fg">Paga a mais</td>
                    </tr>
                    <tr>
                      <th className="pr-2 text-left font-semibold text-text-2">Não paga</th>
                      <td className="rounded-control bg-error-bg p-3.5 font-semibold text-error-fg">Pode reclamar</td>
                      <td className="rounded-control bg-success-bg p-3.5 font-semibold text-success-fg">Acerto</td>
                    </tr>
                  </tbody>
                </table>
                <p className="mt-4 text-caption leading-relaxed text-text-2">
                  O seguro olha para a chuva da zona, não para a sua lavra. Se perder a colheita e não receber, o caso é analisado por uma pessoa.
                </p>
              </Reveal>
            </div>
          </div>
        </section>

        {/* 06 · Parceiros */}
        <section id="parceiros" className="scroll-mt-16 bg-surface py-24 sm:py-32">
          <div className={container}>
            <SectionHead n="06" label="Para parceiros" title="Uma protecção feita a várias mãos." />
            <div className="mt-14 grid gap-5 md:grid-cols-3">
              {partners.map((p, i) => {
                const Icon = [Sprout, Users, Handshake][i];
                return (
                  <Reveal key={p.title} delay={i * 120} className="group relative overflow-hidden rounded-card bg-bg p-8 transition-colors duration-500 hover:bg-primary">
                    <span className="absolute right-6 top-5 font-display text-[64px] font-extrabold leading-none text-primary/[.06] transition-colors duration-500 group-hover:text-white/10">
                      0{i + 1}
                    </span>
                    <Icon className="size-8 text-secondary transition-colors duration-500 group-hover:text-accent" aria-hidden />
                    <h3 className="mt-8 font-display text-2xl font-extrabold text-primary transition-colors duration-500 group-hover:text-white">{p.title}</h3>
                    <p className="mt-3 text-body leading-relaxed text-text-2 transition-colors duration-500 group-hover:text-text-on-dark">{p.text}</p>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* 07 · Canais */}
        <section id="canais" className="scroll-mt-16 py-24 sm:py-32">
          <div className={`${container} grid items-center gap-14 lg:grid-cols-2`}>
            <SectionHead
              n="07"
              label="Canais"
              title="No smartphone ou num telemóvel simples."
              lead="App, web e USSD têm as mesmas regras e os mesmos dados. Os avisos chegam por SMS em qualquer telemóvel."
            />
            <div className="grid gap-5 sm:grid-cols-2">
              <Reveal className={`${card} p-7`}>
                <Phone className="size-6 text-primary" aria-hidden />
                <div className="mt-5 rounded-control bg-primary-ink p-5 font-mono text-small leading-relaxed text-accent shadow-inner">
                  *123#
                  <br />1 Simular
                  <br />2 Aderir
                  <br />3 Minha apolice
                  <br />4 Pagamentos
                </div>
                <Link href="/ussd" className="group mt-5 inline-flex items-center gap-1.5 text-small font-semibold text-primary">
                  Experimentar o USSD
                  <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                </Link>
              </Reveal>
              <Reveal delay={120} className={`${card} p-7`}>
                <Smartphone className="size-6 text-primary" aria-hidden />
                <h3 className="mt-5 font-display text-lg font-extrabold text-primary">App e web</h3>
                <p className="mt-2 text-body leading-relaxed text-text-2">
                  Lavra no mapa, simulação, apólice em PDF, chuva da época e pagamentos. Funciona também sem Internet com os últimos dados.
                </p>
                <Link href="/cliente/entrar" className="group mt-5 inline-flex items-center gap-1.5 text-small font-semibold text-primary">
                  Entrar como agricultor
                  <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                </Link>
              </Reveal>
            </div>
          </div>
        </section>

        {/* 08 · Perguntas */}
        <section id="perguntas" className="scroll-mt-16 bg-surface py-24 sm:py-32">
          <div className={`${container} grid gap-14 lg:grid-cols-[1fr_1.5fr]`}>
            <div>
              <SectionHead n="08" label="Perguntas" title="O que os agricultores perguntam." />
              <Reveal delay={200} as="p" className="mt-6 text-body text-text-2">
                Não encontrou a resposta? Experimente o{" "}
                <Link href="/ussd" className="font-semibold text-primary underline-offset-4 hover:underline">
                  simulador USSD
                </Link>
                .
              </Reveal>
            </div>
            <Reveal delay={100} className="border-t border-border">
              {faq.map((f, i) => (
                <FaqItem key={f.q} q={f.q} a={f.a} index={i} />
              ))}
            </Reveal>
          </div>
        </section>
      </main>

      {/* CTA + rodapé editorial */}
      <footer id="contacto" className="relative isolate overflow-hidden bg-primary-ink text-text-on-dark">
        <Image src={heroImg} alt="" fill sizes="100vw" className="-z-20 object-cover object-[70%_60%] opacity-25" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-primary-deep/80 via-primary-ink/95 to-primary-ink" />

        <div className={`${container} pb-10 pt-24 sm:pt-32`}>
          <div className="flex flex-col gap-10 border-b border-white/10 pb-16 lg:flex-row lg:items-end lg:justify-between">
            <Reveal className="max-w-[720px]">
              <span className="text-small font-semibold uppercase tracking-[.14em] text-accent">Época 2026/27</span>
              <h2 className="mt-5 font-display text-[36px] font-extrabold leading-[1.04] tracking-[-.03em] text-white sm:text-[60px]">
                Proteja a próxima colheita antes de a chuva decidir por si.
              </h2>
              <p className="mt-5 max-w-[560px] text-[17px] leading-relaxed">
                A subscrição fecha antes do início da época das chuvas. Registe a lavra hoje: leva dois minutos.
              </p>
            </Reveal>
            <Reveal delay={150} className="flex flex-col gap-3 sm:flex-row">
              <PrimaryCta href="/cliente/entrar">Proteger a minha lavra</PrimaryCta>
              <GhostCta href="#simular">Simular primeiro</GhostCta>
            </Reveal>
          </div>

          <div className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
            <div>
              <Brand />
              <p className="mt-5 max-w-[300px] text-small leading-relaxed">
                Seguro paramétrico de seca para o massango do Cunene. Decide pela chuva medida, paga no telemóvel.
              </p>
              <span className="mt-6 inline-flex items-center gap-2 rounded-chip bg-white/5 px-3 py-1.5 text-caption font-semibold ring-1 ring-white/10">
                <span className="size-1.5 rounded-full bg-warning" /> Protótipo · dados de demonstração
              </span>
            </div>
            <FooterCol title="Produto" links={[["#como", "Como funciona"], ["#protecoes", "Protecções"], ["#simular", "Simular"], ["#confianca", "Confiança"]]} />
            <FooterCol title="Acesso" links={[["/cliente/entrar", "Agricultor"], ["/entrar", "Gestor e Operador"], ["/ussd", "Simulador USSD"]]} />
            <div>
              <h3 className="text-caption font-semibold uppercase tracking-[.14em] text-white">Dados e fontes</h3>
              <ul className="mt-5 grid gap-3 text-small">
                <li>CHIRPS · fonte principal</li>
                <li>ERA5-Land · confirmação</li>
                <li>INAMET · referência nacional</li>
                <li>
                  Mapas ©{" "}
                  <a href="https://www.openstreetmap.org/copyright" className="text-text-on-dark underline-offset-4 hover:text-white hover:underline">
                    OpenStreetMap
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div aria-hidden className="landing-outline select-none overflow-hidden whitespace-nowrap font-display text-[11.5vw] font-extrabold leading-[.9] tracking-[-.05em] lg:text-[150px]">
            Protecção Rural
          </div>

          <div className="mt-8 flex flex-col gap-6 border-t border-white/10 pt-8 text-caption sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-[640px] leading-relaxed">
              Protótipo do Hackathon NOSSA Seguros · ITEL 2026. Não é um site oficial da NOSSA Seguros. Valores e séries de demonstração.
            </p>
            <BackToTop />
          </div>
        </div>
      </footer>
    </div>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <h3 className="text-caption font-semibold uppercase tracking-[.14em] text-white">{title}</h3>
      <ul className="mt-5 grid gap-3 text-small">
        {links.map(([href, label]) => (
          <li key={href}>
            <a href={href} className="group inline-flex items-center gap-1.5 text-text-on-dark transition-colors hover:text-white">
              <span className="h-px w-0 bg-accent transition-all duration-300 group-hover:w-3" />
              {label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
