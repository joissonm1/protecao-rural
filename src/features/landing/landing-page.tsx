import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  ChevronDown,
  CloudRain,
  FileSearch,
  Handshake,
  Landmark,
  Menu,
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
import { faq, nav, partners, problem, steps, ticker, trust } from "./copy";
import { LandingHistory, LandingProducts, LandingSimulator } from "./landing-live";

const container = "mx-auto w-full max-w-[1240px] px-5 sm:px-8";

function SectionHead({ n, label, title, lead, dark = false }: { n: string; label: string; title: React.ReactNode; lead?: string; dark?: boolean }) {
  return (
    <header className="max-w-[720px]">
      <div className={`flex items-center gap-3 text-small font-semibold uppercase tracking-[.08em] ${dark ? "text-text-on-dark" : "text-text-2"}`}>
        <span className={`font-display text-[40px] font-extrabold leading-none tabular-nums ${dark ? "text-white/25" : "text-primary/20"}`}>{n}</span>
        {label}
      </div>
      <h2 className={`mt-4 font-display text-[31px] font-extrabold leading-[1.08] tracking-[-.02em] sm:text-[44px] ${dark ? "text-white" : "text-primary"}`}>
        {title}
      </h2>
      {lead ? <p className={`mt-4 text-[17px] leading-relaxed ${dark ? "text-text-on-dark" : "text-text-2"}`}>{lead}</p> : null}
    </header>
  );
}

function Brand() {
  return (
    <span className="flex items-center gap-2.5">
      <span className="flex size-9 items-center justify-center rounded-control bg-white/10 ring-1 ring-white/20">
        <ShieldCheck className="size-5 text-accent" aria-hidden />
      </span>
      <span className="leading-[1.1]">
        <span className="block font-display text-[15px] font-extrabold tracking-[.04em] text-white">NOSSA</span>
        <span className="block text-caption font-semibold text-text-on-dark">Protecção Rural</span>
      </span>
    </span>
  );
}

/** Landing pública (SPEC §5, D-015). Hero com fotografia de fundo (decisão 109). */
export function LandingPage() {
  return (
    <div className="bg-bg text-text">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-surface focus:px-4 focus:py-2">
        Saltar para o conteúdo
      </a>

      {/* Nav */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-primary-deep/70 backdrop-blur-md">
        <div className={`${container} flex h-[72px] items-center justify-between gap-6`}>
          <Link href="/" aria-label="NOSSA · Protecção Rural, início">
            <Brand />
          </Link>
          <nav aria-label="Principal" className="hidden lg:block">
            <ul className="flex items-center gap-7 text-[14px] font-medium text-text-on-dark">
              {nav.map((n) => (
                <li key={n.href}>
                  <a href={n.href} className="text-text-on-dark transition-colors hover:text-white">{n.label}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="hidden items-center gap-3 lg:flex">
            <Link href="/entrar" className="rounded-control px-4 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-white/10">
              Entrar
            </Link>
            <Link href="/cliente/entrar" className="rounded-control bg-accent px-4 py-2.5 text-[14px] font-bold text-primary-hover transition-transform hover:-translate-y-px">
              Proteger a minha lavra
            </Link>
          </div>
          <details className="group relative lg:hidden">
            <summary className="flex size-11 cursor-pointer list-none items-center justify-center rounded-control text-white ring-1 ring-white/20 [&::-webkit-details-marker]:hidden">
              <Menu className="size-5" aria-hidden />
              <span className="sr-only">Menu</span>
            </summary>
            <div className="absolute right-0 top-14 w-64 rounded-card bg-primary-deep p-3 shadow-overlay ring-1 ring-white/10">
              <ul className="flex flex-col text-text-on-dark">
                {nav.map((n) => (
                  <li key={n.href}>
                    <a href={n.href} className="block rounded-control px-3 py-3 hover:bg-white/10 hover:text-white">{n.label}</a>
                  </li>
                ))}
              </ul>
              <div className="mt-2 grid gap-2 border-t border-white/10 pt-3">
                <Link href="/entrar" className="rounded-control px-3 py-3 text-center font-semibold text-white ring-1 ring-white/20">Entrar</Link>
                <Link href="/cliente/entrar" className="rounded-control bg-accent px-3 py-3 text-center font-bold text-primary-hover">Proteger a minha lavra</Link>
              </div>
            </div>
          </details>
        </div>
      </header>

      <main id="conteudo">
        {/* Hero */}
        <section id="topo" className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-primary-deep">
          <Image
            src={heroImg}
            alt="Agricultora numa lavra de massango ao pôr do sol"
            fill
            priority
            placeholder="blur"
            sizes="100vw"
            className="-z-20 object-cover object-[70%_center]"
          />
          {/* Véu azul da marca: forte à esquerda (texto), aberto à direita (fotografia) */}
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-primary-deep via-primary-deep/75 to-transparent max-lg:via-primary-deep/80 max-lg:to-primary-deep/55" />
          <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-48 bg-gradient-to-t from-primary-deep to-transparent" />

          <div className={`${container} flex flex-1 items-center pb-16 pt-[120px]`}>
            <div className="grid w-full items-center gap-12 lg:grid-cols-[1.15fr_1fr]">
              <div className="max-w-[640px]">
                <span className="inline-flex items-center gap-2 rounded-chip bg-white/10 px-3.5 py-1.5 text-small font-semibold text-white ring-1 ring-white/20 backdrop-blur">
                  <Sprout className="size-4 text-accent" aria-hidden /> Piloto 2026/27 · Cunene · massango
                </span>
                <h1 className="mt-6 font-display text-[40px] font-extrabold leading-[1.04] tracking-[-.025em] text-white sm:text-[56px] xl:text-[64px]">
                  Quando a chuva falha, o seguro <span className="text-accent">paga sozinho.</span>
                </h1>
                <p className="mt-6 max-w-[540px] text-[17px] leading-relaxed text-text-on-dark sm:text-lg">
                  Protecção da colheita contra a seca para os agricultores do Cunene. Medimos a chuva por satélite, confirmamos com outra
                  fonte e, se faltar, o pagamento chega ao seu telemóvel. Sem peritagem, sem papéis.
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <a href="#simular" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-control bg-accent px-6 font-bold text-primary-hover transition-transform hover:-translate-y-px">
                    Simular o meu seguro <ArrowRight className="size-4" aria-hidden />
                  </a>
                  <a href="#como" className="inline-flex min-h-12 items-center justify-center rounded-control px-6 font-semibold text-white ring-1 ring-white/30 transition-colors hover:bg-white/10">
                    Ver como funciona
                  </a>
                </div>
                <ul className="mt-8 grid gap-2.5 text-[15px] text-white sm:grid-cols-3">
                  {["Sem peritagem", "Paga no telemóvel", "Regras públicas"].map((t) => (
                    <li key={t} className="flex items-center gap-2">
                      <BadgeCheck className="size-5 shrink-0 text-accent" aria-hidden /> {t}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Cartões de vidro sobre a fotografia (SPEC §5.2) */}
              <div className="relative hidden h-[420px] lg:block" role="img" aria-label="Exemplo: chuva desde 1 de Dezembro, pagamento confirmado no telemóvel e duas fontes verificadas.">
                <div className="landing-bob absolute right-[38%] top-6 w-64 rounded-card bg-white/10 p-4 text-white ring-1 ring-white/20 backdrop-blur-md">
                  <div className="flex items-center gap-2 text-caption font-semibold uppercase tracking-[.06em] text-text-on-dark">
                    <CloudRain className="size-4" aria-hidden /> Chuva desde 1/12
                  </div>
                  <div className="mt-1 font-display text-3xl font-extrabold tabular-nums">142 mm</div>
                  <div className="mt-2 h-1.5 rounded-chip bg-white/15">
                    <div className="h-full w-[46%] rounded-chip bg-chart-rain" />
                  </div>
                  <div className="mt-1.5 text-caption text-text-on-dark">limite 310 mm</div>
                </div>
                <div className="landing-bob-slow absolute bottom-16 right-[46%] w-64 rounded-card bg-white/10 p-4 text-white ring-1 ring-white/20 backdrop-blur-md">
                  <div className="flex items-center gap-2 text-caption font-semibold uppercase tracking-[.06em] text-text-on-dark">
                    <Wallet className="size-4" aria-hidden /> Pago no telemóvel
                  </div>
                  <div className="mt-1 font-display text-3xl font-extrabold tabular-nums">38 880 Kz</div>
                  <div className="mt-1 flex items-center gap-1.5 text-caption text-accent">
                    <BadgeCheck className="size-4" aria-hidden /> confirmado
                  </div>
                </div>
                <div className="landing-bob absolute bottom-2 right-[8%] flex items-center gap-3 rounded-chip bg-white/10 px-4 py-2.5 text-small font-semibold text-white ring-1 ring-white/20 backdrop-blur-md">
                  <Satellite className="size-4 text-accent" aria-hidden /> Satélite ✓ · Estação ✓
                </div>
              </div>
            </div>
          </div>

          {/* Faixa de texto em movimento */}
          <div className="border-y border-white/10 bg-primary-deep/80 py-4 backdrop-blur" aria-label={ticker.join(" · ")}>
            <div className="overflow-hidden" aria-hidden>
              <div className="landing-marquee flex w-max gap-10 whitespace-nowrap font-display text-[15px] font-bold uppercase tracking-[.08em] text-text-on-dark">
                {[...ticker, ...ticker, ...ticker, ...ticker].map((t, i) => (
                  <span key={i} className="flex items-center gap-10">
                    {t} <span className="text-accent">●</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 01 · O problema */}
        <section className="py-[72px] sm:py-24">
          <div className={container}>
            <SectionHead
              n="01"
              label="O problema"
              title={<>Uma seca leva a colheita de um ano. <span className="text-secondary">E a de muitas famílias.</span></>}
              lead="No Cunene, o massango depende só da chuva. Quando ela falha, o agricultor perde a colheita e não tem como recomeçar. Os seguros tradicionais não chegam lá: a vistoria custa mais do que o seguro."
            />
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {problem.map((p) => (
                <figure key={p.label} className="rounded-card border border-border bg-surface p-6">
                  <div className="font-display text-[52px] font-extrabold leading-none tabular-nums text-primary">{p.value}</div>
                  <p className="mt-3 text-[17px] font-semibold">{p.label}</p>
                  <figcaption className="mt-3 border-t border-border-subtle pt-3 text-caption text-text-2">Fonte: {p.source}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* 02 · Como funciona */}
        <section id="como" className="scroll-mt-20 bg-surface py-[72px] sm:py-24">
          <div className={container}>
            <SectionHead n="02" label="Como funciona" title="Quatro passos, nenhum papel." lead="Do registo da lavra ao pagamento, tudo acontece no telemóvel. Se não tiver smartphone, o menu USSD faz o mesmo." />
            <ol className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              {steps.map((s, i) => (
                <li key={s.title} className="relative rounded-card border border-border bg-bg p-6">
                  <span className="flex size-11 items-center justify-center rounded-control bg-primary font-display text-lg font-extrabold text-white tabular-nums">
                    {i + 1}
                  </span>
                  <h3 className="mt-5 font-display text-lg font-extrabold text-primary">{s.title}</h3>
                  <p className="mt-2 text-body leading-relaxed text-text-2">{s.text}</p>
                </li>
              ))}
            </ol>
            <ol className="mt-10 flex flex-col gap-3 rounded-card bg-primary-tint/50 p-5 text-small font-semibold text-primary sm:flex-row sm:items-center sm:justify-between">
              {["Apólice activa", "A medir a chuva", "Resultado", "Pago"].map((t, i, all) => (
                <li key={t} className="flex items-center gap-3">
                  <span className="flex size-7 items-center justify-center rounded-chip bg-primary text-caption text-white">{i + 1}</span>
                  {t}
                  {i < all.length - 1 ? <ArrowRight className="hidden size-4 text-primary/50 sm:block" aria-hidden /> : null}
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 03 · Protecções */}
        <section id="protecoes" className="scroll-mt-20 py-[72px] sm:py-24">
          <div className={container}>
            <SectionHead n="03" label="Protecções" title="Um produto, várias protecções." lead="A plataforma é parametrizável: cultura, região e direcção do risco são definidas pela NOSSA em cada produto." />
            <div className="mt-12">
              <LandingProducts />
            </div>
          </div>
        </section>

        {/* 04 · Simular */}
        <section id="simular" className="relative scroll-mt-20 overflow-hidden bg-primary-deep py-[72px] sm:py-24">
          <div aria-hidden className="absolute -right-40 -top-40 size-[560px] rounded-full bg-chart-rain/20 blur-3xl" />
          <div className={`${container} relative grid items-center gap-12 lg:grid-cols-2`}>
            <div>
              <SectionHead
                dark
                n="04"
                label="Simular"
                title="Veja quanto paga e quanto pode receber."
                lead="Escolha o capital e mexa na chuva. O cálculo é o mesmo que a plataforma usa para decidir: público e explicável."
              />
              <ul className="mt-8 grid gap-3 text-[15px] text-text-on-dark">
                <li className="flex gap-3"><BadgeCheck className="size-5 shrink-0 text-accent" aria-hidden /> O patrocinador paga uma parte do prémio.</li>
                <li className="flex gap-3"><BadgeCheck className="size-5 shrink-0 text-accent" aria-hidden /> Quanto menos chover abaixo do limite, mais recebe.</li>
                <li className="flex gap-3"><BadgeCheck className="size-5 shrink-0 text-accent" aria-hidden /> Valores em Kz inteiros, sem letras pequenas.</li>
              </ul>
            </div>
            <LandingSimulator />
          </div>
        </section>

        {/* 05 · Confiança */}
        <section id="confianca" className="scroll-mt-20 py-[72px] sm:py-24">
          <div className={container}>
            <SectionHead n="05" label="Confiança" title="Regras claras. Dados que se podem verificar." />
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {trust.map((t, i) => {
                const Icon = [Satellite, ShieldCheck, FileSearch, MessageCircle][i];
                return (
                  <div key={t.title} className="rounded-card border border-border bg-surface p-6">
                    <span className="flex size-11 items-center justify-center rounded-tile bg-primary-tint text-primary">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <h3 className="mt-4 font-display text-lg font-extrabold text-primary">{t.title}</h3>
                    <p className="mt-2 text-body leading-relaxed text-text-2">{t.text}</p>
                  </div>
                );
              })}
            </div>
            <div className="mt-8 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
              <LandingHistory />
              <div className="rounded-card border border-border bg-surface p-6">
                <h3 className="font-display text-lg font-extrabold text-primary">Risco de base, dito às claras</h3>
                <table className="mt-4 w-full border-separate border-spacing-1 text-center text-small">
                  <thead>
                    <tr>
                      <th className="sr-only">Decisão</th>
                      <th className="font-semibold text-text-2">Com perda</th>
                      <th className="font-semibold text-text-2">Sem perda</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th className="pr-2 text-left font-semibold text-text-2">Paga</th>
                      <td className="rounded-control bg-success-bg p-3 text-success-fg">Acerto</td>
                      <td className="rounded-control bg-warning-bg p-3 text-warning-fg">Paga a mais</td>
                    </tr>
                    <tr>
                      <th className="pr-2 text-left font-semibold text-text-2">Não paga</th>
                      <td className="rounded-control bg-error-bg p-3 text-error-fg">Pode reclamar</td>
                      <td className="rounded-control bg-success-bg p-3 text-success-fg">Acerto</td>
                    </tr>
                  </tbody>
                </table>
                <p className="mt-3 text-caption text-text-2">O seguro olha para a chuva da zona, não para a sua lavra. Se perder a colheita e não receber, o caso é analisado.</p>
              </div>
            </div>
          </div>
        </section>

        {/* 06 · Parceiros */}
        <section id="parceiros" className="scroll-mt-20 bg-surface py-[72px] sm:py-24">
          <div className={container}>
            <SectionHead n="06" label="Para parceiros" title="Uma protecção feita a várias mãos." />
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {partners.map((p, i) => {
                const Icon = [Sprout, Users, Handshake][i];
                return (
                  <div key={p.title} className="rounded-card bg-bg p-6">
                    <Icon className="size-7 text-secondary" aria-hidden />
                    <h3 className="mt-4 font-display text-xl font-extrabold text-primary">{p.title}</h3>
                    <p className="mt-2 text-body leading-relaxed text-text-2">{p.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 07 · Canais */}
        <section className="py-[72px] sm:py-24">
          <div className={`${container} grid items-center gap-12 lg:grid-cols-2`}>
            <SectionHead
              n="07"
              label="Canais"
              title="No smartphone ou num telemóvel simples."
              lead="App, web e USSD têm as mesmas regras e os mesmos dados. Os avisos chegam por SMS em qualquer telemóvel."
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-card border border-border bg-surface p-6">
                <Phone className="size-6 text-primary" aria-hidden />
                <div className="mt-4 rounded-control bg-primary-ink p-4 font-mono text-small leading-relaxed text-accent">
                  *123#<br />1 Simular<br />2 Aderir<br />3 Minha apolice<br />4 Pagamentos
                </div>
                <Link href="/ussd" className="mt-4 inline-flex items-center gap-1.5 text-small font-semibold text-primary hover:underline">
                  Experimentar o USSD <ArrowRight className="size-4" aria-hidden />
                </Link>
              </div>
              <div className="rounded-card border border-border bg-surface p-6">
                <Smartphone className="size-6 text-primary" aria-hidden />
                <h3 className="mt-4 font-display text-lg font-extrabold text-primary">App e web</h3>
                <p className="mt-2 text-body text-text-2">Lavra no mapa, simulação, apólice em PDF, chuva da época e pagamentos. Funciona também sem Internet com os últimos dados.</p>
                <Link href="/cliente/entrar" className="mt-4 inline-flex items-center gap-1.5 text-small font-semibold text-primary hover:underline">
                  Entrar como agricultor <ArrowRight className="size-4" aria-hidden />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 08 · Perguntas */}
        <section id="perguntas" className="scroll-mt-20 bg-surface py-[72px] sm:py-24">
          <div className={`${container} grid gap-12 lg:grid-cols-[1fr_1.4fr]`}>
            <SectionHead n="08" label="Perguntas" title="O que os agricultores perguntam." />
            <div className="divide-y divide-border border-y border-border">
              {faq.map((f) => (
                <details key={f.q} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-[17px] font-bold text-primary [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden />
                  </summary>
                  <p className="mt-3 text-body leading-relaxed text-text-2">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section id="contacto" className="relative isolate overflow-hidden bg-primary-deep py-20">
          <Image src={heroImg} alt="" fill sizes="100vw" className="-z-20 object-cover object-[70%_70%] opacity-35" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-primary-deep via-primary-deep/90 to-primary-deep/60" />
          <div className={`${container} flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between`}>
            <div className="max-w-[640px]">
              <h2 className="font-display text-[31px] font-extrabold leading-[1.08] tracking-[-.02em] text-white sm:text-[44px]">
                Proteja a próxima colheita antes do fecho da subscrição.
              </h2>
              <p className="mt-4 text-[17px] text-text-on-dark">A subscrição fecha antes do início da época das chuvas. Fale connosco ou adira já.</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/cliente/entrar" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-control bg-accent px-6 font-bold text-primary-hover">
                Proteger a minha lavra <ArrowRight className="size-4" aria-hidden />
              </Link>
              <a href="#perguntas" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-control px-6 font-semibold text-white ring-1 ring-white/30 hover:bg-white/10">
                <MessageCircle className="size-4" aria-hidden /> Ver as perguntas
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Rodapé */}
      <footer className="bg-primary-ink py-14 text-text-on-dark [&_a]:[color:inherit]">
        <div className={container}>
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <Brand />
              <p className="mt-4 text-small">Seguro paramétrico de seca para o massango do Cunene.</p>
            </div>
            <div>
              <h3 className="text-small font-semibold uppercase tracking-[.08em] text-white">Produto</h3>
              <ul className="mt-4 grid gap-2.5 text-small">
                <li><a href="#como" className="hover:text-white">Como funciona</a></li>
                <li><a href="#protecoes" className="hover:text-white">Protecções</a></li>
                <li><a href="#simular" className="hover:text-white">Simular</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-small font-semibold uppercase tracking-[.08em] text-white">Acesso</h3>
              <ul className="mt-4 grid gap-2.5 text-small">
                <li><Link href="/cliente/entrar" className="hover:text-white">Agricultor</Link></li>
                <li><Link href="/entrar" className="hover:text-white">Gestor e Operador</Link></li>
                <li><Link href="/ussd" className="hover:text-white">Simulador USSD</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-small font-semibold uppercase tracking-[.08em] text-white">Dados</h3>
              <ul className="mt-4 grid gap-2.5 text-small">
                <li className="flex items-center gap-2"><Satellite className="size-4" aria-hidden /> CHIRPS · ERA5-Land</li>
                <li className="flex items-center gap-2"><Landmark className="size-4" aria-hidden /> INAMET (referência nacional)</li>
                <li>Mapa © <a href="https://www.openstreetmap.org/copyright" className="underline hover:text-white">OpenStreetMap</a></li>
              </ul>
            </div>
          </div>
          <p className="mt-12 border-t border-white/10 pt-6 text-caption">
            Protótipo do Hackathon NOSSA Seguros · ITEL 2026. Não é um site oficial da NOSSA Seguros. Dados de demonstração.
          </p>
        </div>
      </footer>
    </div>
  );
}
