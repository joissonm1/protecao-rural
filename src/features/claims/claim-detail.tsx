"use client";
import type * as React from "react";
import Link from "next/link";
import { CircleCheck, CircleX, Link2, TriangleAlert, Wallet } from "lucide-react";
import { payoutKz } from "@/components/domain/payout";
import { plainSummary } from "@/components/domain/plain-summary";
import { SecondOpinionPanel } from "@/components/domain/second-opinion-panel";
import { SEVERITY_LABEL, severityOf } from "@/components/domain/severity";
import { SourceEvidenceCard } from "@/components/domain/source-evidence-card";
import { Timeline } from "@/components/domain/timeline";
import { RuleTag, StatusBadge } from "@/components/shared";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useClaim } from "@/lib/api";
import { formatKz, formatMm, formatNumber } from "@/lib/format";
import { AGREEMENT_LIMIT_PTS, SEASON, SEASON_START_YEAR } from "@/mocks/constants";
import { cn } from "@/lib/utils";
import type { Claim, SeverityLevel } from "@/types";

/**
 * Detalhe do sinistro (G5). Um único componente: no painel lateral da lista (`panel`)
 * e na página `/[id]` (`page`, com o cálculo passo a passo). `readOnly` (Operador): sem ligação à auditoria.
 */
export function ClaimDetail({ id, variant, readOnly = false }: { id: string | undefined; variant: "panel" | "page"; readOnly?: boolean }) {
  const { data: c, isPending, isError, error, refetch } = useClaim(id);

  if (!id) {
    return (
      <Card className="p-5 text-sm text-text-2" aria-label="Detalhe do sinistro">
        Escolha um sinistro na lista.
      </Card>
    );
  }
  if (isPending) {
    return (
      <Card className="p-5 text-sm text-text-2" aria-busy aria-label="Detalhe do sinistro">
        A carregar o sinistro…
      </Card>
    );
  }
  if (isError) {
    return (
      <Alert tone="err">
        {error.message || "Não foi possível carregar o sinistro."}{" "}
        <button type="button" className="cursor-pointer font-semibold underline" onClick={() => refetch()}>
          Tentar de novo
        </button>
      </Alert>
    );
  }
  return <ClaimBody c={c} variant={variant} readOnly={readOnly} />;
}

function ClaimBody({ c, variant, readOnly }: { c: Claim; variant: "panel" | "page"; readOnly: boolean }) {
  const page = variant === "page";
  const base = readOnly ? "/operador/sinistros" : "/gestor/sinistros";
  const principal = c.evidence.find((e) => e.role === "PRINCIPAL");

  return (
    <div className="flex flex-col gap-4" aria-label="Detalhe do sinistro">
      <div className="flex flex-wrap items-center gap-3">
        <ClaimStatusBadge c={c} />
        <Badge tone="neu" size="lg">
          Apólice {c.policyId}
        </Badge>
        <Badge tone="gray" size="lg">
          Produto {c.productVersion}
        </Badge>
        {c.replay ? (
          <Badge tone="warn" size="lg">
            <TriangleAlert aria-hidden /> Dados de repetição {SEASON} · SIMULADO <RuleTag rule="RN-37" className="text-inherit" />
          </Badge>
        ) : null}
        {!page ? (
          <Link href={`${base}/${c.id}`} className="ml-auto text-small font-semibold">
            Abrir página
          </Link>
        ) : null}
      </div>

      <SimpleSummary c={c} page={page} href={`${base}/${c.id}`} />

      {page && !readOnly && c.paymentId ? (
        <div className="flex">
          <PaymentLink c={c} />
        </div>
      ) : null}

      <section className={cn("flex gap-4", page ? "flex-wrap" : "flex-col")} aria-label="Evidências por fonte">
        {c.evidence.map((e) => (
          <SourceEvidenceCard key={e.sourceId} evidence={e} className={page ? "flex-[1_1_280px]" : undefined} />
        ))}
        <Agreement c={c} className={page ? "flex-[1_1_260px]" : undefined} />
      </section>

      <SecondOpinionPanel claimId={c.id} policyId={c.policyId} />

      {page && principal?.rainMm != null ? <Calculation c={c} rainMm={principal.rainMm} /> : null}

      <Card className="flex flex-col gap-3 p-[22px]" aria-label="Linha temporal">
        <h2 className="text-section font-bold">Linha temporal</h2>
        <Timeline events={c.timeline} label="Linha temporal" />
      </Card>

      {!readOnly && !page ? (
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="secondary" size="sm">
            <Link href={`/gestor/auditoria?entidade=SINISTRO&id=${c.id}`}>
              <Link2 aria-hidden /> Ver evidência na auditoria
            </Link>
          </Button>
          <PaymentLink c={c} />
        </div>
      ) : null}
    </div>
  );
}

const SEVERITY_TONE: Record<SeverityLevel, "gray" | "info" | "warn" | "err"> = {
  NENHUMA: "gray",
  LEVE: "info",
  MODERADA: "warn",
  SEVERA: "err",
  MAXIMA: "err",
};

/**
 * Camada 1 da linguagem simples: uma frase para quem não é técnico, com o nível de severidade.
 * A camada 2 ("ver cálculo") é o cálculo passo a passo da página do sinistro.
 */
function SimpleSummary({ c, page, href }: { c: Claim; page: boolean; href: string }) {
  const rain = c.evidence.find((e) => e.role === "PRINCIPAL")?.rainMm;
  const level = rain != null ? severityOf(rain, c.triggerMm, c.exitMm, c.curve, c.curveSteps) : null;
  return (
    <Card className="flex flex-col gap-2 p-[18px]" aria-label="Em palavras simples">
      <span className="label-caps">Em palavras simples</span>
      <p className="text-body leading-normal font-semibold">{plainSummary(c)}</p>
      <p className="flex flex-wrap items-center gap-2 text-small text-text-2">
        {level && level !== "NENHUMA" ? (
          <>
            Nível <Badge tone={SEVERITY_TONE[level]}>{SEVERITY_LABEL[level]}</Badge>
          </>
        ) : null}
        {page ? (
          <span>Ver cálculo: mais abaixo, em «Cálculo passo a passo».</span>
        ) : (
          <Link href={href} className="font-semibold">
            Ver cálculo
          </Link>
        )}
      </p>
    </Card>
  );
}

/** G5 → G6: abre a ordem de pagamento do sinistro (só o Gestor; o Operador não vê `/gestor`). */
export function PaymentLink({ c }: { c: Pick<Claim, "paymentId"> }) {
  if (!c.paymentId) return null;
  return (
    <Button asChild variant="secondary" size="sm">
      <Link href={`/gestor/pagamentos?q=${c.paymentId}`}>
        <Wallet aria-hidden /> Ver pagamento {c.paymentId}
      </Link>
    </Button>
  );
}

/** "Aprovado automaticamente · RN-53" no G5; nos outros estados, `StatusBadge` + regra. */
function ClaimStatusBadge({ c }: { c: Claim }) {
  if (c.status === "APROVADO" && c.rule === "RN-53")
    return (
      <Badge tone="ok" size="lg">
        <CircleCheck aria-hidden /> Aprovado automaticamente · RN-53
      </Badge>
    );
  return (
    <span className="flex items-center gap-2">
      <StatusBadge kind="claim" status={c.status} size="lg" />
      <RuleTag rule={c.rule} />
    </span>
  );
}

/** Cartão "Concordância das fontes" (RN-36) com as verificações do caso. */
function Agreement({ c, className }: { c: Claim; className?: string }) {
  const [a, b] = c.evidence;
  const both = a && b && a.rainMm != null && b.rainMm != null;
  const gap = both ? Math.abs(a.payoutPct - b.payoutPct) : null;
  let text: React.ReactNode;
  let ok = true;
  if (!b) {
    text = "Só há uma fonte com dados: não há como comparar.";
    ok = false;
  } else if (a.activates !== b.activates) {
    ok = false;
    const on = a.activates ? a : b;
    const off = a.activates ? b : a;
    text = (
      <>
        {on.sourceName} activa e {off.sourceName} não (RN-36). Caso enviado ao Operador.
      </>
    );
  } else if (gap != null && gap > AGREEMENT_LIMIT_PTS) {
    ok = false;
    text = (
      <>
        A diferença é de <strong className="tabular">{formatNumber(gap)} pontos</strong>, acima do limite de {AGREEMENT_LIMIT_PTS} pontos
        (RN-36).
      </>
    );
  } else if (!a.activates) {
    text = "Nenhuma fonte activa: não há indemnização.";
  } else {
    text = (
      <>
        As duas fontes activam e a diferença é de <strong className="tabular">{formatNumber(gap ?? 0)} pontos</strong>, abaixo do limite de{" "}
        {AGREEMENT_LIMIT_PTS} pontos (RN-36).
      </>
    );
  }
  const Icon = ok ? CircleCheck : CircleX;

  return (
    <Card className={cn("flex flex-col gap-2.5 p-[18px]", className)}>
      <span className={cn("flex items-center gap-2 font-bold", ok ? "text-success" : "text-error")}>
        <Icon className="size-[18px]" aria-hidden />
        <span className="text-text">Concordância das fontes</span>
      </span>
      <p className="text-sm leading-normal">{text}</p>
      {c.checks
        .filter((k) => k.rule !== "RN-36")
        .map((k) => (
          <p key={k.rule} className="flex flex-wrap items-center gap-2 text-sm">
            {k.label} ({k.rule}){" "}
            <Badge tone={k.ok ? "ok" : "err"}>
              {k.ok ? <CircleCheck aria-hidden /> : <CircleX aria-hidden />}
              {k.ok ? "OK" : "Falhou"}
            </Badge>
          </p>
        ))}
    </Card>
  );
}

/** "1/12–31/3" → "1/12/2018 a 31/3/2019": o ano vem da época do seed. */
const withYears = (period: string) => {
  const [from, to] = period.split("–");
  return `${from}/${SEASON_START_YEAR} a ${to}/${SEASON_START_YEAR + 1}`;
};

/** Cálculo passo a passo da fonte principal, tudo a partir de T, E e capital do sinistro. */
function Calculation({ c, rainMm }: { c: Claim; rainMm: number }) {
  const principal = c.evidence.find((e) => e.role === "PRINCIPAL")!;
  const { triggerMm: t, exitMm: e, capital } = c;
  const paid = payoutKz(capital, rainMm, t, e);
  // Decisão 24 (revista): o passo a passo só se calcula aqui para a curva linear. Outra curva usa o detalhe da API.
  const linear = c.curve === "LINEAR";
  const span = Math.round((t - e) * 10) / 10;
  const done = Math.round((t - rainMm) * 10) / 10;
  const ratio = Math.min(Math.max(span > 0 ? done / span : 0, 0), 1);
  const active = rainMm < t;
  const total = rainMm <= e;

  return (
    <Card className="flex flex-col gap-3.5 p-[22px]" aria-label="Cálculo passo a passo">
      <h2 className="text-section font-bold">Cálculo passo a passo · fonte principal</h2>
      {!linear && c.calculationDetail?.length ? (
        <ol className="tabular m-0 flex list-decimal flex-col gap-2.5 pl-5 text-body leading-normal">
          {c.calculationDetail.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>
      ) : null}
      {!linear && !c.calculationDetail?.length ? (
        <Alert tone="info">Cálculo detalhado disponível com a API.</Alert>
      ) : null}
      {linear ? (
        <ol className="tabular m-0 flex list-decimal flex-col gap-2.5 pl-5 text-body leading-normal">
          <li>
            Chuva de {withYears(principal.period)} no píxel {c.pixel}: <strong>{formatMm(rainMm)}</strong> (soma diária, 1 casa decimal)
          </li>
          <li>
            {active ? (
              <>
                Está abaixo do limiar de activação T = {formatNumber(t, 0)} mm e{" "}
                {total ? "no limiar de saída E" : "acima do limiar de saída E"} = {formatNumber(e, 0)} mm →{" "}
                <strong>{total ? "pagamento total" : "pagamento parcial"}</strong> (RN-50)
              </>
            ) : (
              <>
                Não está abaixo do limiar de activação T = {formatNumber(t, 0)} mm → <strong>sem pagamento</strong> (RN-50)
              </>
            )}
          </li>
          {active ? (
            <>
              <li>
                ({formatNumber(t, 0)} − {formatNumber(rainMm)}) / ({formatNumber(t, 0)} − {formatNumber(e, 0)}) = {formatNumber(done)} /{" "}
                {formatNumber(span, 0)} = <strong>{formatNumber(ratio, 4)}</strong>
              </li>
              <li>
                {formatKz(capital)} × {formatNumber(ratio, 4)} = <strong>{formatKz(paid)}</strong> · arredondado ao kwanza por defeito (RN-57)
              </li>
            </>
          ) : null}
        </ol>
      ) : null}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-control bg-primary px-4 py-3.5 text-white">
        <span className="font-semibold">
          {c.status === "APROVADO" ? "Indemnização aprovada" : "Indemnização calculada (fonte principal)"}
        </span>
        <span className="tabular font-display text-[26px] font-extrabold">{formatKz(c.amount ?? (linear ? paid : principal.payout))}</span>
      </div>
    </Card>
  );
}
