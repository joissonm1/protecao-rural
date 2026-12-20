"use client";
import type * as React from "react";
import Link from "next/link";
import { CircleCheck, CircleX, Link2, TriangleAlert, Wallet } from "lucide-react";
import { payoutKz } from "@/components/domain/payout";
import { ReceiptActions } from "@/components/domain/receipt-actions";
import { plainSummary } from "@/components/domain/plain-summary";
import { SecondOpinionPanel } from "@/components/domain/second-opinion-panel";
import { SEVERITY_LABEL, severityOf } from "@/components/domain/severity";
import { SourceEvidenceCard } from "@/components/domain/source-evidence-card";
import { Timeline } from "@/components/domain/timeline";
import { HashText, RuleTag, StatusBadge } from "@/components/shared";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button-custom";
import { Card } from "@/components/ui/card";
import { useClaim } from "@/lib/api";
import { formatKz, formatMm, formatNumber } from "@/lib/format";
import { seasonStartYear } from "@/lib/season";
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
        {c.settlementPhase === "ADVANCE" ? (
          <Badge tone="info" size="lg">
            Adiantamento garantido <RuleTag rule="RN-95" className="text-inherit" />
          </Badge>
        ) : c.settlementPhase === "FINAL_SETTLEMENT" ? (
          <Badge tone="gray" size="lg">
            Liquidação final{c.alreadyPaidAdvanceKz ? ` · adiantado ${formatKz(c.alreadyPaidAdvanceKz)}` : ""}
          </Badge>
        ) : null}
        {c.receiptHash ? (
          <Badge tone="gray" size="lg" title="Recibo verificável (RN-96): qualquer pessoa pode refazer a conta em /verificar">
            Recibo <HashText value={`${c.receiptHash.slice(0, 8)}…`} />
          </Badge>
        ) : null}
        {c.replay ? (
          <Badge tone="warn" size="lg">
            <TriangleAlert aria-hidden /> Dados de repetição {c.season ?? ""} <RuleTag rule="RN-37" className="text-inherit" />
          </Badge>
        ) : null}
        {!page ? (
          <Link href={`${base}/${c.id}`} className="ml-auto text-small font-semibold">
            Abrir página
          </Link>
        ) : null}
      </div>

      <SimpleSummary c={c} page={page} href={`${base}/${c.id}`} />

      {c.receipt ? <ReceiptActions receipt={c.receipt} /> : null}

      {page && !readOnly && c.paymentId ? (
        <div className="flex">
          <PaymentLink c={c} />
        </div>
      ) : null}

      <section className={cn("flex gap-4", page ? "flex-wrap" : "flex-col")} aria-label="Evidências por fonte">
        {c.evidence.map((e) => (
          <SourceEvidenceCard key={e.sourceId} evidence={e} triggerMm={c.triggerMm} className={page ? "flex-[1_1_280px]" : undefined} />
        ))}
        <Agreement c={c} className={page ? "flex-[1_1_260px]" : undefined} />
      </section>

      {c.neighbour ? <NeighbourCheck c={c} /> : null}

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
  SEM_EVENTO: "gray",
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
        {level && level !== "SEM_EVENTO" ? (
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

/**
 * Cartão "Concordância das fontes" (RN-36, D-023). A confirmação (já corrigida pela API para a climatologia da
 * fonte que decide) só gera conflito quando cruza o limite T além da tolerância δ, em mm.
 */
function Agreement({ c, className }: { c: Claim; className?: string }) {
  const a = c.evidence.find((e) => e.role === "PRINCIPAL") ?? c.evidence[0];
  const b = c.evidence.find((e) => e !== a);
  // Sem a tolerância calibrada pela API, compara só os lados do limite (δ = 0) e diz que falta o δ.
  const delta = c.conflictDeltaMm ?? 0;
  const deltaText = c.conflictDeltaMm != null ? `${formatNumber(c.conflictDeltaMm)} mm` : "n/d";
  const T = c.triggerMm;
  let text: React.ReactNode;
  let ok = true;
  if (!a || a.rainMm == null) {
    text = "A fonte que decide não tem dados suficientes: o caso vai para o Operador (RN-33).";
    ok = false;
  } else if (!b || b.rainMm == null) {
    text = "Só há uma fonte com dados: não há como comparar.";
    ok = false;
  } else {
    const diff = Math.abs(a.rainMm - b.rainMm);
    const conflict = a.activates ? b.rainMm >= T + delta : b.rainMm <= T - delta;
    if (conflict) {
      ok = false;
      text = (
        <>
          {a.sourceName} {a.activates ? "activa" : "não activa"}, mas {b.sourceName} tem{" "}
          <strong className="tabular">{formatNumber(b.rainMm)} mm</strong>, além do limite de {formatNumber(T)} mm ± δ{" "}
          {deltaText} (RN-36). Caso enviado ao Operador.
        </>
      );
    } else if (!a.activates) {
      text = "Nenhuma fonte activa: não há indemnização.";
    } else {
      text = (
        <>
          As fontes concordam: diferença de <strong className="tabular">{formatNumber(diff)} mm</strong>; a confirmação não passa{" "}
          {formatNumber(T)} mm ± δ {deltaText} (RN-36).
        </>
      );
    }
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

/** "1/12–31/3" → "1/12/2018 a 31/3/2019": o ano vem da época do sinistro. */
const withYears = (period: string, season?: string) => {
  const [from, to] = period.split("–");
  if (!season) return `${from} a ${to}`;
  const y = seasonStartYear(season);
  return `${from}/${y} a ${to}/${y + 1}`;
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
      <h2 className="text-section font-bold">Cálculo passo a passo · fonte que decide</h2>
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
            Chuva de {withYears(principal.period, c.season)} no píxel {c.pixel}: <strong>{formatMm(rainMm)}</strong> (soma diária, 1 casa decimal)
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
          {c.status === "APROVADO" ? "Indemnização aprovada" : "Indemnização calculada (fonte que decide)"}
        </span>
        <span className="tabular font-display text-[26px] font-extrabold">{formatKz(c.amount ?? (linear ? paid : principal.payout))}</span>
      </div>
    </Card>
  );
}

/** Decisão 197 · RN-88: o que a estação vizinha teria decidido. Só informa; o valor sai da estação de referência. */
function NeighbourCheck({ c }: { c: Claim }) {
  const n = c.neighbour!;
  // O quadrante vem da API; sem ele, compara o valor decidido com o que a vizinha pagaria.
  const paysHere = n.quadrant ? n.quadrant.startsWith("PAGA") : (c.amount ?? 0) > 0;
  const paysThere = (n.payoutPct ?? 0) > 0;
  const same = paysHere === paysThere;
  const missed = !paysHere && paysThere;
  return (
    <Card className="flex flex-col gap-2 p-[18px]" aria-label="Estação vizinha">
      <h3 className="flex items-center gap-2 font-semibold">
        Estação vizinha <RuleTag rule="RN-88" />
      </h3>
      <p className="tabular text-sm">
        {n.station}: {n.rainMm != null ? formatMm(n.rainMm) : "n/d"},{" "}
        {paysThere ? `pagaria ${formatNumber(n.payoutPct!)}%` : "não pagaria"}.
      </p>
      <Badge tone={same ? "ok" : missed ? "err" : "warn"} className="self-start">
        {same ? <CircleCheck aria-hidden /> : <TriangleAlert aria-hidden />}
        {same
          ? "As duas estações decidem o mesmo"
          : missed
            ? "Não pagou e a vizinha pagaria: vai ao Operador"
            : "Pagou e a vizinha não pagaria: o contrato paga"}
      </Badge>
      <p className="text-caption text-text-2">Só informa: o valor sai da estação de referência (RN-82).</p>
    </Card>
  );
}
