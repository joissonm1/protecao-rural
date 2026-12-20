import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BadgeCheck, FileSearch, MessageCircle, Phone, Satellite, ShieldCheck, UserPlus } from "lucide-react";
import heroImg from "../../../public/landing/milho-campo.jpg";
import lavrasImg from "../../../public/landing/lavras.jpg";
import { faq, institutions, steps, trust } from "./copy";
import { InstitutionLogo, NossaBrand, StoreBadge } from "./landing-brand";
import { LandingHistory, LandingProducts } from "./landing-live";
import { BackToTop, FaqItem, LandingNav, Marquee, Reveal } from "./landing-motion";
import { LegalLinks } from "./legal-links";
import { LandingAssistant } from "./landing-assistant";

const container = "mx-auto w-full max-w-[1240px] px-5 sm:px-8";
const card =
  "rounded-card border border-border bg-surface transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-card-hover motion-reduce:transition-none motion-reduce:hover:translate-y-0";

/** Secções do menu (para marcar a secção activa ao descer). */
const sections = ["topo", "como", "protecoes", "confianca", "app", "perguntas"];

const d = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

function SectionHead({ label, title, lead, dark = false }: { label: string; title: React.ReactNode; lead?: string; dark?: boolean }) {
  return (
    <header className="max-w-[760px]">
      <Reveal className={`text-small font-semibold uppercase tracking-[.14em] ${dark ? "text-text-on-dark" : "text-text-2"}`}>{label}</Reveal>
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

/** Entradas no topo (decisão 192): criar conta, entrar, *123# e o portal da equipa. Botões de 48 px, sem pílulas. */
function LandingEntry() {
  const primary =
    "flex min-h-12 items-center justify-between gap-3 rounded-control px-5 py-3 text-base font-semibold no-underline transition-colors";
  return (
    <div className="rounded-card bg-surface p-6 text-text shadow-card sm:p-7">
      <h2 className="font-display text-2xl font-extrabold text-primary">Proteja a sua lavra</h2>
      <p className="mt-2 text-body leading-relaxed text-text-2">
        Crie a conta com o seu número de telefone. Na área do agricultor escolhe a lavra, a cultura e o capital, e vê quanto paga.
      </p>
      <div className="mt-6 grid gap-3">
        <Link prefetch={false} href="/cliente/entrar" className={`${primary} bg-primary text-white hover:bg-primary-hover hover:text-white`}>
          <span className="flex items-center gap-3">
            <UserPlus className="size-5" aria-hidden /> Criar conta de agricultor
          </span>
          <ArrowRight className="size-5" aria-hidden />
        </Link>
        <Link prefetch={false} href="/cliente/entrar?modo=entrar" className={`${primary} bg-surface text-primary ring-1 ring-primary/40 hover:bg-primary-tint hover:text-primary`}>
          <span>Já tenho conta: entrar</span>
          <ArrowRight className="size-5" aria-hidden />
        </Link>
        <Link prefetch={false} href="/ussd" className={`${primary} bg-surface text-primary ring-1 ring-border hover:bg-primary-tint hover:text-primary`}>
          <span className="flex items-center gap-3">
            <Phone className="size-5" aria-hidden /> Sem smartphone: *123#
          </span>
          <ArrowRight className="size-5" aria-hidden />
        </Link>
      </div>
      <p className="mt-5 border-t border-border pt-4 text-small text-text-2">
        Trabalha na NOSSA?{" "}
        <Link prefetch={false} href="/entrar" className="font-semibold text-primary underline underline-offset-4">
          Portal da equipa
        </Link>
      </p>
    </div>
  );
}

/**
 * Landing pública (SPEC §5). Design da versão anterior à 148 (decisão 157) com as entradas no topo (o simulador saiu na decisão 192),
 * menos secções, sem pastilhas e com duas cores (verde e azul) em vez de verde, ouro e vermelho (decisão 161).
 */
export function LandingPage() {
  return (
    <div className="landing-root bg-bg text-text">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-control focus:bg-surface focus:px-4 focus:py-2">
        Saltar para o conteúdo
      </a>
      <LandingNav sections={sections} />

      <main id="conteudo">
        {/* Topo: a promessa e, ao lado, as entradas (decisão 192: o simulador saiu, as contas fazem-se na área do agricultor) */}
        <section id="topo" className="relative isolate flex min-h-[100svh] scroll-mt-16 flex-col overflow-hidden bg-primary-deep">
          <div className="landing-settle absolute inset-0 -z-20">
            {/* Sem placeholder="blur" (decisão 173): o desfoque é um filtro SVG em ecrã inteiro e prendia o primeiro desenho;
                por baixo já está o azul do topo. */}
            <Image src={heroImg} alt="Milharal verde sob céu limpo" fill priority sizes="100vw" className="object-cover object-center" />
          </div>
          {/* Véu de cor única (sem gradiente) para o texto ter contraste AA sobre a fotografia. */}
          <div aria-hidden className="absolute inset-0 -z-10 bg-primary-deep/80" />

          <div className={`${container} flex flex-1 items-center pb-12 pt-[104px] lg:pt-[96px]`}>
            <div className="grid w-full items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
              <div className="max-w-[620px]">
                <h1 className="landing-rise-soft font-display text-[34px] font-extrabold leading-[1.06] tracking-[-.02em] text-white sm:text-[50px]" style={d(0)}>
                  Se a chuva falhar, <span className="text-accent">o seguro paga no telemóvel.</span>
                </h1>
                <p className="landing-rise mt-5 max-w-[520px] text-[17px] leading-relaxed text-text-on-dark sm:text-lg" style={d(100)}>
                  A chuva da sua zona vem da estação do INAMET e do satélite. Sem peritagem e sem papéis.
                </p>
                <ul className="landing-rise mt-7 grid gap-3 text-[15px] text-white" style={d(180)}>
                  {["Escolha o capital e veja quanto paga", "Recebe sozinho se a chuva passar o limite", "Funciona também por *123#, sem smartphone"].map((t) => (
                    <li key={t} className="flex items-center gap-3">
                      <BadgeCheck className="size-5 shrink-0 text-accent" aria-hidden /> {t}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="landing-rise" style={d(240)}>
                <LandingEntry />
              </div>
            </div>
          </div>

          <div className="landing-rise border-t border-white/10 bg-primary-deep py-5" style={d(440)}>
            <p className="sr-only">
              Hackathon NOSSA Seguros · ITEL 2026 e fontes de dados (não implica parceria comercial): NOSSA Seguros,{" "}
              {institutions.map((i) => i.short).join(", ")}.
            </p>
            {/* Carrossel das instituições (decisão 118): lento (60 s por volta), pára ao passar o rato ou com foco,
                e fica parado com movimento reduzido. A segunda cópia só existe para o ciclo não ter salto. */}
            <Marquee>
                {[0, 1].map((k) => (
                  <div key={k} className="flex items-center gap-14 pr-14">
                    <span className="flex items-center rounded-control bg-white px-4 py-2">
                      <Image src="/assets/logo_nossa_corte.webp" alt="" width={116} height={28} className="h-7 w-auto" />
                    </span>
                    {institutions.map((i) => (
                      <InstitutionLogo key={i.short} short={i.short} name={i.name} logo={i.logo} />
                    ))}
                  </div>
                ))}
            </Marquee>
          </div>
        </section>

        {/* 01 · Como funciona */}
        <section id="como" className="scroll-mt-16 bg-surface py-20 sm:py-28">
          <div className={container}>
            <SectionHead label="Como funciona" title="Quatro passos, nenhum papel." />
            <div className="relative mt-14">
              <Reveal as="span" delay={60} className="reveal-line absolute left-0 right-0 top-[22px] hidden h-px bg-primary/25 lg:block">{null}</Reveal>
              <ol className="relative grid gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
                {steps.map((s, i) => (
                  <Reveal as="li" key={s.title} delay={i * 120}>
                    <span className="reveal-pop relative flex size-11 items-center justify-center rounded-control bg-primary font-display text-base font-extrabold tabular-nums text-white ring-8 ring-surface">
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

        {/* 02 · Protecções */}
        <section id="protecoes" className="scroll-mt-16 py-20 sm:py-28">
          <div className={container}>
            <SectionHead label="Protecções" title="Uma protecção para cada zona." />
            <Reveal delay={120} className="mt-12">
              <LandingProducts />
            </Reveal>
          </div>
        </section>

        {/* 03 · Confiança */}
        <section id="confianca" className="scroll-mt-16 bg-surface py-20 sm:py-28">
          <div className={container}>
            <SectionHead label="Confiança" title="Regras claras. Dados que se podem verificar." />
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {trust.map((t, i) => {
                const Icon = [Satellite, ShieldCheck, FileSearch, MessageCircle][i];
                return (
                  <Reveal key={t.title} delay={i * 100} className={`${card} landing-lift p-7`}>
                    <Icon className="size-6 text-primary" aria-hidden />
                    <h3 className="mt-5 font-display text-lg font-extrabold text-primary">{t.title}</h3>
                    <p className="mt-2 text-body leading-relaxed text-text-2">{t.text}</p>
                  </Reveal>
                );
              })}
            </div>
            <Reveal className="mt-6">
              <LandingHistory />
            </Reveal>
            <Reveal as="p" className="mt-6 text-body text-text-2">
              Cada pagamento tem um recibo que qualquer pessoa pode conferir.{" "}
              <Link prefetch={false} href="/verificar" className="font-semibold text-primary underline-offset-4 hover:underline">
                Verificar um recibo
              </Link>
            </Reveal>
          </div>
        </section>

        {/* 04 · App e USSD */}
        <section id="app" className="scroll-mt-16 overflow-hidden py-20 sm:py-28">
          <div className={`${container} grid items-center gap-14 lg:grid-cols-[1.1fr_1fr]`}>
            <div>
              <SectionHead
                label="App e USSD"
                title="No smartphone ou num telemóvel simples."
                lead="Na app regista a lavra no mapa, adere e acompanha a chuva. Sem smartphone, o *123# faz o mesmo e os avisos chegam por SMS."
              />
              <Reveal delay={200} className="mt-10 flex flex-wrap gap-3">
                <StoreBadge store="google" />
                <StoreBadge store="apple" />
              </Reveal>
              <Reveal delay={260} as="p" className="mt-4 text-caption text-text-2">
                A app ainda não está nas lojas.
              </Reveal>
              <Reveal className={`${card} mt-8 flex flex-wrap items-center gap-5 p-5`}>
                <span className="flex size-12 shrink-0 items-center justify-center rounded-tile bg-primary-deep font-mono text-small font-bold text-white" aria-hidden>*123#</span>
                <div className="min-w-[200px] flex-1">
                  <h3 className="font-display text-base font-extrabold text-primary">Sem smartphone? Marque *123#</h3>
                  <p className="text-small text-text-2">Simular, aderir e ver a apólice em qualquer telemóvel.</p>
                </div>
                <Link prefetch={false} href="/ussd" className="inline-flex shrink-0 items-center gap-1 text-small font-semibold text-primary">
                  Experimentar
                  <ArrowUpRight className="size-4" aria-hidden />
                </Link>
              </Reveal>
            </div>
            <Reveal delay={150} className="reveal-photo">
              <div className="overflow-hidden rounded-[20px] bg-surface-muted">
                <Image src={lavrasImg} alt="Lavras de milho e hortícolas em fila, com palmeiras ao fundo" sizes="(min-width: 1024px) 520px, 100vw" className="aspect-[4/5] w-full object-cover object-[40%_center]" />
              </div>
            </Reveal>
          </div>
        </section>

        {/* 05 · Perguntas */}
        <section id="perguntas" className="scroll-mt-16 bg-surface py-20 sm:py-28">
          <div className={`${container} grid gap-14 lg:grid-cols-[1fr_1.5fr]`}>
            <SectionHead label="Perguntas" title="O que os agricultores perguntam." />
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

        <div className={`${container} pb-10 pt-8`}>
          <div className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1.2fr]">
            <div>
              <NossaBrand size="lg" />
              <p className="mt-5 max-w-[300px] text-small leading-relaxed">
                Seguro agrícola pela chuva da sua zona, no Cuanza Sul e no Icolo e Bengo. Paga no telemóvel.
              </p>
              <p className="mt-4 text-caption">Protótipo do hackathon.</p>
            </div>
            <FooterCol title="Produto" links={[["#topo", "Início"], ["#como", "Como funciona"], ["#protecoes", "Protecções"], ["#confianca", "Confiança"]]} />
            <FooterCol title="Acesso" links={[["/cliente/entrar", "Criar conta de agricultor"], ["/cliente/entrar?modo=entrar", "Entrar como agricultor"], ["#app", "App do agricultor"], ["/ussd", "Simulador USSD"], ["/verificar", "Verificar um recibo"], ["/entrar", "Portal da equipa (demo)"]]} />
            <FooterCol
              title="Legal"
              links={[
                ["/privacidade", "Privacidade"],
                ["/termos", "Termos e condições"],
                ["/reembolso", "Reembolso"],
                ["/cookies", "Cookies"],
                ["/acessibilidade", "Acessibilidade"],
              ]}
            />
            <div>
              <h3 className="text-caption font-semibold uppercase tracking-[.14em] text-white">Dados e fontes</h3>
              <ul className="mt-5 grid gap-3 text-small">
                <li>INAMET + CHIRPS v3 · chuva que decide</li>
                <li>ERA5-Land · confirmação independente</li>
                <li>GGPEN Tech-Agro · áreas agrícolas</li>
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
            <div className="max-w-[720px] leading-relaxed">
              <p>
                Protótipo do Hackathon NOSSA Seguros · ITEL 2026. Não é um site oficial da NOSSA Seguros nem uma oferta de seguro: não se
                vendem apólices nem se cobram pagamentos reais. Valores e séries de demonstração.
              </p>
              <LegalLinks className="mt-3" />
            </div>
            <BackToTop />
          </div>
        </div>
      </footer>
      <LandingAssistant />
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
              {label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
