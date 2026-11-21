import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { NossaBrand } from "./landing-brand";
import { LegalLinks } from "./legal-links";

/** Data da última revisão dos textos legais (mostrada em cada página). */
export const LEGAL_UPDATED = "21/11/2026";

/** Quem responde pelo protótipo. Não é a NOSSA Seguros: não inventar NIF, morada nem contactos da empresa. */
export const RESPONSIBLE =
  "a equipa participante no Hackathon NOSSA Seguros · ITEL 2026 (3.ª edição), no desafio «Protecção Rural: Seguro Paramétrico Agrícola»";
export const CONTACT = "o canal oficial do Hackathon NOSSA Seguros · ITEL 2026, indicando «Protecção Rural» no assunto";

/**
 * Página legal (decisão 117): texto simples, uma coluna legível (máx. 720 px), sem animações, títulos reais
 * (h1/h2) para leitores de ecrã e índice no topo. Funciona de 320 px a desktop.
 */
export function LegalDoc({
  title,
  intro,
  sections,
}: {
  title: string;
  intro: React.ReactNode;
  sections: { id: string; title: string; body: React.ReactNode }[];
}) {
  return (
    <div className="min-h-screen bg-bg text-text">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-surface focus:px-4 focus:py-2">
        Saltar para o conteúdo
      </a>
      <header className="bg-primary-deep">
        <div className="mx-auto flex w-full max-w-[1040px] flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-8">
          <Link href="/" aria-label="NOSSA · Protecção Rural, página inicial">
            <NossaBrand />
          </Link>
          <Link href="/" className="inline-flex min-h-10 items-center gap-2 rounded-control px-3 text-small font-semibold text-white ring-1 ring-white/30 hover:bg-white/10 hover:text-white">
            <ArrowLeft className="size-4" aria-hidden /> Voltar ao site
          </Link>
        </div>
      </header>

      <main id="conteudo" className="mx-auto w-full max-w-[720px] px-4 py-10 sm:px-8 sm:py-14">
        <p className="text-small font-semibold uppercase tracking-[.1em] text-text-2">Informação legal</p>
        <h1 className="mt-3 font-display text-[30px] font-extrabold leading-tight text-primary sm:text-[40px]">{title}</h1>
        <p className="mt-3 text-small text-text-2">Última actualização: {LEGAL_UPDATED}</p>

        <div className="mt-6 rounded-card border border-warning/40 bg-warning-bg p-4 text-sm leading-relaxed text-warning-fg">
          <strong>Protótipo.</strong> Este site é um protótipo do Hackathon NOSSA Seguros · ITEL 2026. Não é um site oficial da NOSSA
          Seguros, não vende apólices e não faz cobranças nem pagamentos reais. Use apenas dados fictícios.
        </div>

        <div className="mt-8 text-base leading-relaxed [&_p+p]:mt-4">{intro}</div>

        <nav aria-label="Nesta página" className="mt-8 rounded-card border border-border bg-surface p-5">
          <h2 className="text-small font-semibold uppercase tracking-[.1em] text-text-2">Nesta página</h2>
          <ol className="mt-3 grid gap-1.5 text-sm">
            {sections.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="inline-flex min-h-10 items-center text-primary underline underline-offset-4">
                  {i + 1}. {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {sections.map((s, i) => (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-t`} className="mt-10 scroll-mt-6">
            <h2 id={`${s.id}-t`} className="font-display text-xl font-extrabold text-primary sm:text-2xl">
              {i + 1}. {s.title}
            </h2>
            <div className="mt-3 text-base leading-relaxed [&_li]:mt-1.5 [&_p+p]:mt-4 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-6">{s.body}</div>
          </section>
        ))}
      </main>

      <footer className="border-t border-border bg-surface">
        <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-4 px-4 py-8 text-sm sm:px-8">
          <LegalLinks tone="light" />
          <p className="text-text-2">
            Protótipo do Hackathon NOSSA Seguros · ITEL 2026. Não é um site oficial da NOSSA Seguros. Responsável: {RESPONSIBLE}.
          </p>
        </div>
      </footer>
    </div>
  );
}
