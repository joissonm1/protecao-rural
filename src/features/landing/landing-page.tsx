import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, FileSearch, Satellite, ShieldCheck, UserRound } from "lucide-react";
import heroImg from "../../../public/landing/chuva.jpg";
import massangoImg from "../../../public/landing/massango.jpg";
import { faq, institutions, steps3, trust } from "./copy";
import { LandingHistory, LandingProducts, LandingSimulator } from "./landing-live";
import { BackToTop, FaqItem, LandingNav, Reveal } from "./landing-motion";
import { RuralBrand } from "@/components/shared/rural-brand";
import { LegalLinks } from "./legal-links";
import { LandingAssistant } from "./landing-assistant";

const container = "mx-auto w-full max-w-[1200px] px-5 sm:px-8";

/** Título de secção: só o título e, se for preciso, uma frase. Sem números de secção nem etiquetas (decisão 148). */
function SectionHead({ title, lead, dark = false }: { title: React.ReactNode; lead?: string; dark?: boolean }) {
  return (
    <header className="max-w-[720px]">
      <Reveal as="h2" className={`font-display text-[32px] font-extrabold leading-[1.08] tracking-[-.025em] sm:text-[44px] ${dark ? "text-white" : "text-primary"}`}>
        {title}
      </Reveal>
      {lead ? (
        <Reveal as="p" delay={100} className={`mt-4 text-[18px] leading-relaxed ${dark ? "text-text-on-dark" : "text-text-2"}`}>
          {lead}
        </Reveal>
      ) : null}
    </header>
  );
}

/**
 * Landing pública (SPEC §5, decisão 148). Primeiro vende: uma frase, o simulador logo ao lado e três passos.
 * Depois, para quem quer saber mais: confiança, protecções, sem smartphone e perguntas. Identidade da app
 * (verde-massango, ouro e areia; Bricolage + Atkinson), só nesta página. Sem gradientes, sem contadores animados,
 * sem promessas que o protótipo não cumpre, e com as páginas legais no rodapé.
 */
export function LandingPage() {
  return (
    <div className="landing-root bg-bg text-text">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-control focus:bg-surface focus:px-4 focus:py-2">
        Saltar para o conteúdo
      </a>
      <LandingNav sections={["simular", "como", "confianca", "sem-smartphone", "perguntas"]} />

      <main id="conteudo">
        {/* Topo: a promessa numa frase e o simulador ao lado */}
        <section id="simular" className="relative isolate scroll-mt-16 overflow-hidden bg-primary-deep">
          <div className="landing-settle absolute inset-0 -z-20">
            <Image src={heroImg} alt="" fill priority placeholder="blur" sizes="100vw" className="object-cover object-[70%_center]" />
          </div>
          {/* Véu de cor única (sem gradiente) para o texto ter contraste AA sobre a fotografia. */}
          <div aria-hidden className="absolute inset-0 -z-10 bg-primary-deep/80" />

          <div className={`${container} grid items-center gap-10 pb-16 pt-[112px] lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:pb-24 lg:pt-[132px]`}>
            <div className="max-w-[600px]">
              <h1 className="landing-rise font-display text-[40px] font-extrabold leading-[1.02] tracking-[-.03em] text-white sm:text-[56px] xl:text-[64px]">
                Se a chuva faltar, <span className="text-accent">recebe no telemóvel.</span>
              </h1>
              <p className="landing-rise mt-6 max-w-[520px] text-[19px] leading-relaxed text-text-on-dark" style={{ "--d": "100ms" } as React.CSSProperties}>
                Seguro de seca para o massango do Cunene. Medimos a chuva por si e pagamos sem peritagem.
              </p>
              <div className="landing-rise mt-8 flex flex-col gap-3 sm:flex-row" style={{ "--d": "180ms" } as React.CSSProperties}>
                <a
                  href="#simulador"
                  className="inline-flex min-h-[56px] items-center justify-center gap-2 rounded-[16px] bg-accent px-7 text-[17px] font-bold text-primary-ink no-underline transition-colors hover:bg-white hover:text-primary-ink lg:hidden"
                >
                  Simular agora
                  <ArrowRight className="size-5" aria-hidden />
                </a>
                <a
                  href="#como"
                  className="inline-flex min-h-[56px] items-center justify-center gap-2 rounded-[16px] px-2 text-[17px] font-bold text-white no-underline underline-offset-4 hover:text-white hover:underline"
                >
                  Como funciona
                  <ArrowRight className="size-5" aria-hidden />
                </a>
              </div>
            </div>
            <div className="landing-rise w-full max-w-[480px] justify-self-center lg:justify-self-end" style={{ "--d": "220ms" } as React.CSSProperties}>
              <LandingSimulator />
            </div>
          </div>

          {/* Carrossel das instituições (decisões 118 e 151): lento (60 s por volta), pára ao passar o rato ou com foco
              e fica parado com «reduzir movimento». A segunda cópia só existe para o ciclo não ter salto. */}
          <div className="border-t border-white/10 bg-primary-deep/90 py-5">
            <p className="sr-only">
              Hackathon NOSSA Seguros · ITEL 2026 e fontes de dados (não implica parceria comercial):{" "}
              {institutions.map((i) => `${i.short}, ${i.name}`).join("; ")}.
            </p>
            <div className="landing-marquee-wrap overflow-hidden" aria-hidden>
              <div className="landing-marquee flex w-max items-center gap-12">
                {[0, 1].map((k) => (
                  <div key={k} className="flex items-center gap-12 pr-12">
                    {institutions.map((i) => (
                      <span key={i.short} className="flex items-center gap-3 whitespace-nowrap">
                        <span className="flex h-10 min-w-10 items-center justify-center rounded-full bg-white/10 px-3 font-display text-[15px] font-extrabold tracking-[.02em] text-accent">
                          {i.short}
                        </span>
                        <span className="text-small text-text-on-dark">{i.name}</span>
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Como funciona: três passos */}
        <section id="como" className="scroll-mt-16 py-24 sm:py-28">
          <div className={`${container} grid items-center gap-14 lg:grid-cols-[1fr_1.1fr]`}>
            <div>
              <SectionHead title="Três passos. Nenhum papel." lead="Do registo da lavra ao pagamento, tudo acontece no telemóvel." />
              <ol className="mt-12 grid gap-8">
                {steps3.map((s, i) => (
                  <Reveal as="li" key={s.title} delay={i * 120} className="flex gap-5">
                    <span className="font-display text-[44px] font-extrabold leading-none tabular-nums text-primary">{i + 1}</span>
                    <div>
                      <h3 className="font-display text-[22px] font-extrabold text-primary">{s.title}</h3>
                      <p className="mt-1.5 max-w-[460px] text-[17px] leading-relaxed text-text-2">{s.text}</p>
                    </div>
                  </Reveal>
                ))}
              </ol>
            </div>
            <Reveal delay={150} className="relative">
              <Image src={massangoImg} alt="Espiga de massango na lavra" placeholder="blur" sizes="(min-width: 1024px) 560px, 100vw" className="aspect-[4/3] w-full rounded-[28px] object-cover" />
            </Reveal>
          </div>
        </section>

        {/* Confiança */}
        <section id="confianca" className="scroll-mt-16 bg-primary-deep py-24 sm:py-28">
          <div className={container}>
            <SectionHead dark title="Regras claras. Contas que qualquer um pode verificar." />
            <div className="mt-14 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {trust.map((t, i) => {
                const Icon = [Satellite, UserRound, FileSearch, ShieldCheck][i];
                return (
                  <Reveal key={t.title} delay={i * 90}>
                    <span className="flex size-12 items-center justify-center rounded-full bg-accent text-primary-deep">
                      <Icon className="size-6" aria-hidden />
                    </span>
                    <h3 className="mt-5 font-display text-[20px] font-extrabold text-white">{t.title}</h3>
                    <p className="mt-2 text-[16px] leading-relaxed text-text-on-dark">{t.text}</p>
                  </Reveal>
                );
              })}
            </div>
            <Reveal className="mt-14 flex flex-col gap-4 rounded-[24px] bg-white/5 p-6 ring-1 ring-white/10 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <p className="max-w-[640px] text-[17px] leading-relaxed text-text-on-dark">
                Cada pagamento traz um recibo com a chuva, a regra e o valor. Tem um número e pode ser confirmado por qualquer pessoa.
              </p>
              <Link href="/verificar" className="inline-flex min-h-[52px] shrink-0 items-center gap-2 rounded-[16px] bg-white px-6 font-bold text-primary no-underline hover:bg-accent hover:text-primary-ink">
                Verificar um recibo
                <ArrowUpRight className="size-5" aria-hidden />
              </Link>
            </Reveal>
          </div>
        </section>

        {/* Protecções e histórico */}
        <section id="protecoes" className="scroll-mt-16 py-24 sm:py-28">
          <div className={container}>
            <SectionHead title="Hoje a seca no Cunene. Amanhã, outras culturas." lead="A NOSSA define a cultura, a região e o risco de cada produto. A plataforma é a mesma." />
            <Reveal delay={100} className="mt-12">
              <LandingProducts />
            </Reveal>
            <Reveal delay={150} className="mt-6">
              <LandingHistory />
            </Reveal>
          </div>
        </section>

        {/* Sem smartphone */}
        <section id="sem-smartphone" className="scroll-mt-16 bg-surface py-24 sm:py-28">
          <div className={`${container} grid items-center gap-14 lg:grid-cols-[1fr_1fr]`}>
            {/* Telefone simples desenhado, com o menu USSD verdadeiro do protótipo (sem fotografias de pessoas, decisão 149). */}
            <Reveal className="order-2 flex justify-center lg:order-1">
              <div aria-hidden className="w-[280px] rounded-[36px] bg-primary-deep p-5 shadow-overlay">
                <div className="flex items-center justify-between text-[11px] font-semibold text-text-on-dark">
                  <span>Unitel</span>
                  <span>*123#</span>
                </div>
                <div className="mt-3 rounded-[14px] bg-[#dde5c6] p-4 font-mono text-[13px] leading-relaxed text-primary-ink">
                  <p>NOSSA RURAL - Seguro de Seca</p>
                  <p className="mt-2">1. Simular</p>
                  <p>2. Aderir</p>
                  <p>3. Minha apolice</p>
                  <p>4. Pagamentos</p>
                  <p>0. Sair</p>
                  <p className="mt-2">&gt; 1</p>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"].map((k) => (
                    <span key={k} className="flex h-10 items-center justify-center rounded-full bg-white/10 font-display text-lg font-bold text-bg">
                      {k}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>
            <div className="order-1 lg:order-2">
              <SectionHead title="Funciona em qualquer telemóvel." lead="Com smartphone, a app mostra a chuva da sua zona e os avisos. Sem smartphone, marque *123#: simula, adere e vê os pagamentos. Os avisos chegam por SMS." />
              <Reveal delay={150} className="mt-8 flex flex-wrap items-center gap-4">
                <Link href="/ussd" className="inline-flex min-h-[56px] items-center gap-3 rounded-[16px] bg-primary px-6 text-[17px] font-bold text-white no-underline hover:bg-primary-hover hover:text-white">
                  <span className="font-mono">*123#</span>
                  Experimentar
                  <ArrowRight className="size-5" aria-hidden />
                </Link>
              </Reveal>
              <Reveal delay={200} as="p" className="mt-5 text-small text-text-2">
                A app ainda não está nas lojas: nesta fase de protótipo pode experimentar a simulação nesta página e o menu USSD.
              </Reveal>
            </div>
          </div>
        </section>

        {/* Perguntas */}
        <section id="perguntas" className="scroll-mt-16 py-24 sm:py-28">
          <div className={`${container} grid gap-12 lg:grid-cols-[1fr_1.5fr]`}>
            <SectionHead title="O que os agricultores perguntam." />
            <Reveal delay={100} className="border-t border-border">
              {faq.map((f, i) => (
                <FaqItem key={f.q} q={f.q} a={f.a} index={i} />
              ))}
            </Reveal>
          </div>
        </section>
      </main>

      <footer id="contacto" className="bg-primary-ink text-text-on-dark">
        <div className={`${container} pb-10 pt-20`}>
          <div className="flex flex-col gap-8 border-b border-white/10 pb-14 lg:flex-row lg:items-end lg:justify-between">
            <Reveal className="max-w-[640px]">
              <h2 className="font-display text-[34px] font-extrabold leading-[1.05] tracking-[-.03em] text-white sm:text-[48px]">
                Proteja a próxima colheita antes de a chuva decidir por si.
              </h2>
            </Reveal>
            <Reveal delay={120}>
              <a
                href="#simulador"
                className="inline-flex min-h-[56px] items-center justify-center gap-2 whitespace-nowrap rounded-[16px] bg-accent px-7 text-[17px] font-bold text-primary-ink no-underline hover:bg-white hover:text-primary-ink"
              >
                Simular agora
                <ArrowRight className="size-5" aria-hidden />
              </a>
            </Reveal>
          </div>

          <div className="grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
            <div>
              <RuralBrand size="lg" />
              <p className="mt-5 max-w-[300px] text-small leading-relaxed">Seguro de seca para o massango do Cunene. Decide pela chuva medida, paga no telemóvel.</p>
            </div>
            <FooterCol title="Produto" links={[["#simulador", "Simular"], ["#como", "Como funciona"], ["#confianca", "Confiança"], ["#perguntas", "Perguntas"]]} />
            <FooterCol title="Acesso" links={[["/ussd", "Menu USSD *123#"], ["/verificar", "Verificar um recibo"], ["/entrar", "Portal da equipa (demo)"]]} />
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
          </div>

          <div className="flex flex-col gap-6 border-t border-white/10 pt-8 text-caption sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-[760px] leading-relaxed">
              <p>
                Protótipo do Hackathon NOSSA Seguros · ITEL 2026. Não é um site oficial da NOSSA Seguros nem uma oferta de seguro: não se vendem
                apólices nem se cobram pagamentos reais. Valores e séries de demonstração. Chuva: INAMET + CHIRPS v3, confirmação ERA5-Land. Mapas ©{" "}
                <a href="https://www.openstreetmap.org/copyright" className="text-text-on-dark underline underline-offset-4 hover:text-white">
                  OpenStreetMap
                </a>
                . Fotografias: Unsplash.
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
      <h3 className="text-small font-bold text-white">{title}</h3>
      <ul className="mt-4 grid gap-3 text-small">
        {links.map(([href, label]) => (
          <li key={href}>
            <a href={href} className="text-text-on-dark transition-colors hover:text-white">
              {label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
