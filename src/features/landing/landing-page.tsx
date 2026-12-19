import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  FileSearch,
  Handshake,
  MessageCircle,
  Satellite,
  ShieldCheck,
  Smartphone,
  Sprout,
  Users,
} from "lucide-react";
import heroImg from "../../../public/landing/massango-campo.jpg";
import agricultoraImg from "../../../public/landing/lavoura.jpg";
import { faq, institutions, manifesto, partners, problem, steps, trust } from "./copy";
import { InstitutionLogo, NossaBrand, StoreBadge } from "./landing-brand";
import { LandingHistory, LandingProducts, LandingSimulator } from "./landing-live";
import { BackToTop, FaqItem, LandingNav, Reveal, SectionRail } from "./landing-motion";
import { LegalLinks } from "./legal-links";
import { LandingAssistant } from "./landing-assistant";

const container = "mx-auto w-full max-w-[1240px] px-5 sm:px-8";
const card =
  "rounded-card border border-border bg-surface transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-card-hover motion-reduce:transition-none motion-reduce:hover:translate-y-0";

const rail = [
  { id: "topo", n: "00", label: "Início" },
  { id: "problema", n: "01", label: "O problema" },
  { id: "como", n: "02", label: "Como funciona" },
  { id: "protecoes", n: "03", label: "Protecções" },
  { id: "simular", n: "04", label: "Simular" },
  { id: "confianca", n: "05", label: "Confiança" },
  { id: "parceiros", n: "06", label: "Parceiros" },
  { id: "app", n: "07", label: "App" },
  { id: "perguntas", n: "08", label: "Perguntas" },
];

const d = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

function SectionHead({ n, label, title, lead, dark = false }: { n: string; label: string; title: React.ReactNode; lead?: string; dark?: boolean }) {
  return (
    <header className="max-w-[760px]">
      <Reveal className={`flex items-center gap-4 text-small font-semibold uppercase tracking-[.14em] ${dark ? "text-text-on-dark" : "text-text-2"}`}>
        <span className="tabular-nums">{n}</span>
        <span aria-hidden className={`block h-px w-12 ${dark ? "bg-white/30" : "bg-primary/30"}`} />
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

/**
 * Landing pública (SPEC §5), de volta à versão de antes da decisão 148 (decisão 157), com fotografias reais de campo
 * e os logótipos oficiais no carrossel (decisão 158). Decisão 117: sem gradientes, sem botões pílula,
 * movimento contido, sem contadores animados, sem promessas que o protótipo não cumpre (a app ainda não está nas lojas)
 * e com as páginas legais no rodapé.
 */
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
          <div className="landing-settle absolute inset-0 -z-20">
            <Image src={heroImg} alt="Campo de massango com as espigas maduras" fill priority placeholder="blur" sizes="100vw" className="object-cover object-center" />
          </div>
          {/* Véu de cor única (sem gradiente) para o texto ter contraste AA sobre a fotografia. */}
          <div aria-hidden className="absolute inset-0 -z-10 bg-primary-deep/80" />

          <div className={`${container} flex flex-1 items-center pb-10 pt-[104px] lg:pb-8 lg:pt-[96px]`}>
            <div className="grid w-full items-center gap-12 lg:grid-cols-[1.35fr_1fr]">
              <div className="max-w-[720px]">
                <span className="landing-rise inline-flex items-center gap-2 rounded-control bg-white/10 px-3.5 py-1.5 text-small font-semibold text-white ring-1 ring-white/20" style={d(0)}>
                  <span aria-hidden className="inline-flex size-2 rounded-full bg-accent" />
                  Protótipo do piloto 2026/27 · Cunene · massango
                </span>
                <h1 className="landing-rise mt-6 font-display text-[34px] font-extrabold leading-[1.06] tracking-[-.02em] text-white sm:text-[50px] xl:text-[56px]" style={d(80)}>
                  Seguro de seca para o massango. <span className="text-accent">Se a chuva falhar, paga no telemóvel.</span>
                </h1>
                <p className="landing-rise mt-5 max-w-[580px] text-[17px] leading-relaxed text-text-on-dark sm:text-lg" style={d(180)}>
                  Para os agricultores do Cunene. Medimos a chuva com a estação do INAMET e o satélite e confirmamos com outra fonte. Se a chuva
                  ficar abaixo do limite do contrato, o pagamento é calculado sem peritagem e enviado para a carteira móvel.
                </p>
                <div className="landing-rise mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap" style={d(280)}>
                  <a
                    href="#simular"
                    className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-control bg-accent px-6 font-semibold text-primary-ink no-underline hover:bg-white hover:text-primary-ink"
                  >
                    Simular quanto paga
                    <ArrowRight className="size-4" aria-hidden />
                  </a>
                  <a
                    href="#como"
                    className="inline-flex min-h-[52px] items-center justify-center rounded-control px-6 font-semibold text-white no-underline ring-1 ring-white/40 hover:bg-white/10 hover:text-white"
                  >
                    Ver como funciona
                  </a>
                </div>
                <ul className="landing-rise mt-6 flex flex-wrap gap-x-8 gap-y-3 text-[15px] text-white" style={d(360)}>
                  {["Sem peritagem", "Paga no telemóvel", "Regras públicas"].map((t) => (
                    <li key={t} className="flex items-center gap-2">
                      <BadgeCheck className="size-5 shrink-0 text-accent" aria-hidden /> {t}
                    </li>
                  ))}
                </ul>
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
            <div className="landing-marquee-wrap overflow-hidden" aria-hidden>
              <div className="landing-marquee flex w-max items-center gap-14">
                {[0, 1].map((k) => (
                  <div key={k} className="flex items-center gap-14 pr-14">
                    <span className="flex items-center rounded-control bg-white px-4 py-2">
                      <Image src="/assets/logo_nossa_corte.webp" alt="" width={766} height={185} className="h-7 w-auto" />
                    </span>
                    {institutions.map((i) => (
                      <InstitutionLogo key={i.short} short={i.short} name={i.name} logo={i.logo} />
                    ))}
                  </div>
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
                  <span className="font-display text-[64px] font-extrabold leading-none tracking-[-.03em] tabular-nums text-primary sm:text-[80px]">{p.value}</span>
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
                <Reveal key={line} delay={i * 90} as="p" className={i % 2 ? "text-white" : "text-white/70"}>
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
              <span aria-hidden className="absolute left-0 right-0 top-[22px] hidden h-px bg-primary/25 lg:block" />
              <ol className="relative grid gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
                {steps.map((s, i) => (
                  <Reveal as="li" key={s.title} delay={i * 140}>
                    <span className="relative flex size-11 items-center justify-center rounded-control bg-primary font-display text-base font-extrabold tabular-nums text-white ring-8 ring-surface">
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
                {["O patrocinador paga uma parte do prémio.", "Quanto mais longe do limite, mais recebe.", "Valores em Kz inteiros, sem letras pequenas."].map((t, i) => (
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
                    <span className="flex size-12 items-center justify-center rounded-tile bg-primary-tint text-primary">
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
                  <Reveal key={p.title} delay={i * 100} className="relative overflow-hidden rounded-card border border-border bg-bg p-8 transition-colors duration-300 hover:border-primary/40">
                    <Icon className="size-8 text-secondary" aria-hidden />
                    <h3 className="mt-8 font-display text-2xl font-extrabold text-primary">{p.title}</h3>
                    <p className="mt-3 text-body leading-relaxed text-text-2">{p.text}</p>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* 07 · App e canais */}
        <section id="app" className="scroll-mt-16 overflow-hidden py-24 sm:py-32">
          <div className={`${container} grid items-center gap-14 lg:grid-cols-[1.1fr_1fr]`}>
            <div>
              <SectionHead
                n="07"
                label="App e canais"
                title="A sua apólice no bolso. Ou num telemóvel simples."
                lead="A app Protecção Rural está em preparação: vai servir para registar a lavra no mapa, simular, aderir, ver a chuva da sua zona e receber os avisos. Sem smartphone, o menu USSD faz o mesmo."
              />
              <Reveal delay={200} className="mt-10 flex flex-wrap gap-3">
                <StoreBadge store="google" />
                <StoreBadge store="apple" />
              </Reveal>
              <Reveal delay={260} as="p" className="mt-4 text-caption text-text-2">
                Ainda não está publicada nas lojas. Nesta fase de protótipo pode experimentar a simulação nesta página e o menu USSD.
              </Reveal>
              <Reveal className={`${card} mt-10 flex flex-wrap items-center gap-5 p-5`}>
                <span className="flex size-12 shrink-0 items-center justify-center rounded-tile bg-primary-ink font-mono text-small font-bold text-accent" aria-hidden>*123#</span>
                <div className="min-w-[200px] flex-1">
                  <h3 className="font-display text-base font-extrabold text-primary">Sem smartphone? Marque *123#</h3>
                  <p className="text-small text-text-2">Simular, aderir, ver a apólice e os pagamentos em qualquer telemóvel. Avisos por SMS.</p>
                </div>
                <Link href="/ussd" className="group inline-flex shrink-0 items-center gap-1 text-small font-semibold text-primary">
                  Experimentar
                  <ArrowUpRight className="size-4" aria-hidden />
                </Link>
              </Reveal>
            </div>
            <Reveal delay={150} className="relative">
              <div className="relative overflow-hidden rounded-[20px]">
                <Image src={agricultoraImg} alt="Agricultoras a plantar numa lavra" placeholder="blur" sizes="(min-width: 1024px) 520px, 100vw" className="aspect-[4/5] w-full object-cover object-[75%_center]" />
                <div className="absolute inset-x-4 bottom-4 flex items-center gap-3 rounded-card bg-white p-4 sm:inset-x-5 sm:bottom-5">
                  <span className="flex size-10 items-center justify-center rounded-tile bg-success-bg text-success">
                    <ShieldCheck className="size-5" aria-hidden />
                  </span>
                  <div className="flex-1">
                    <div className="text-caption font-semibold uppercase tracking-[.08em] text-text-2">Exemplo · apólice activa</div>
                    <div className="font-display text-base font-extrabold text-primary">Lavra em Ombadja · 1,5 ha</div>
                  </div>
                  <Smartphone className="size-5 shrink-0 text-text-3" aria-hidden />
                </div>
              </div>
            </Reveal>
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

        <div className={`${container} pb-10 pt-24 sm:pt-32`}>
          <div className="flex flex-col gap-10 border-b border-white/10 pb-16 lg:flex-row lg:items-end lg:justify-between">
            <Reveal className="max-w-[720px]">
              <span className="text-small font-semibold uppercase tracking-[.14em] text-accent">Piloto 2026/27 (protótipo)</span>
              <h2 className="mt-5 font-display text-[36px] font-extrabold leading-[1.04] tracking-[-.03em] text-white sm:text-[60px]">
                Proteja a próxima colheita antes de a chuva decidir por si.
              </h2>
              <p className="mt-5 max-w-[560px] text-[17px] leading-relaxed">
                No piloto, a subscrição fecha antes do início da época das chuvas, para ser justo com todos. Simule já quanto pagaria e quanto
                poderia receber.
              </p>
            </Reveal>
            <Reveal delay={150} className="flex flex-col gap-3 sm:flex-row">
              <a
                href="#simular"
                className="inline-flex min-h-[52px] items-center justify-center gap-2 whitespace-nowrap rounded-control bg-accent px-7 font-semibold text-primary-ink no-underline hover:bg-white hover:text-primary-ink"
              >
                Simular agora
                <ArrowRight className="size-4" aria-hidden />
              </a>
            </Reveal>
          </div>

          <div className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1.2fr]">
            <div>
              <NossaBrand size="lg" />
              <p className="mt-5 max-w-[300px] text-small leading-relaxed">
                Seguro paramétrico de seca para o massango do Cunene. Decide pela chuva medida, paga no telemóvel.
              </p>
              <span className="mt-6 inline-flex items-center gap-2 rounded-control bg-white/5 px-3 py-1.5 text-caption font-semibold ring-1 ring-white/10">
                <span className="size-1.5 rounded-full bg-warning" /> Protótipo · dados de demonstração
              </span>
            </div>
            <FooterCol title="Produto" links={[["#como", "Como funciona"], ["#protecoes", "Protecções"], ["#simular", "Simular"], ["#confianca", "Confiança"]]} />
            <FooterCol title="Acesso" links={[["#app", "App do agricultor"], ["/ussd", "Simulador USSD"], ["/verificar", "Verificar um recibo"], ["/entrar", "Portal da equipa (demo)"]]} />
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
      <LandingAssistant />
    </div>
  );
}
