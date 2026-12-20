"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleCheck, Leaf, Lock, TriangleAlert } from "lucide-react";
import { SourceEvidenceCard } from "@/components/domain/source-evidence-card";
import { FarmProfileCard } from "@/components/domain/farm-profile-card";
import { SecondOpinionPanel } from "@/components/domain/second-opinion-panel";
import { Timeline } from "@/components/domain/timeline";
import { PageHeader, RuleTag, StatusBadge } from "@/components/shared";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useExceptionCase, usePolicy, usePolicyOutlook } from "@/lib/api";
import { RainOutlookCard } from "@/components/domain/rain-outlook";
import { formatKz, formatNumber } from "@/lib/format";
import { useSession } from "@/stores/session";
import type { ExceptionDetail } from "@/types";
import { DecisionForm } from "./decision-form";

const crumbs = (id: string) => [
  { label: "Fila de excepções", href: "/operador" },
  { label: id },
];

/** "CHIRPS v3" → "CHIRPS" (texto corrido do aviso). */
const shortName = (name: string) => name.replace(/ v\d+$/, "");

/** Aviso de cada motivo, com o tom do texto das telas ("Escolha entre as evidências; não pode alterar regras nem valores"). */
function Notice({ d }: { d: ExceptionDetail }) {
  switch (d.reason) {
    case "CONFLITO_FONTES": {
      const on = d.claim.evidence.find((e) => e.activates);
      const off = d.claim.evidence.find((e) => !e.activates);
      return (
        <Alert tone="info">
          As fontes levam a decisões diferentes
          {on && off
            ? `: o ${shortName(on.sourceName)} activa e o ${shortName(off.sourceName)} não`
            : null}
          . O sistema não paga sozinho.{" "}
          <strong>Escolha entre as evidências</strong>; não pode alterar regras
          nem valores.
        </Alert>
      );
    }
    case "DADOS_INSUFICIENTES":
      return (
        <Alert tone="warn">
          Os dias válidos não chegam para avaliar a janela. O sistema não paga
          sozinho. <strong>Decida como avançar</strong>; não pode alterar regras
          nem valores.
        </Alert>
      );
    case "FONTE_INDISPONIVEL":
      return (
        <Alert tone="warn">
          Há fontes que não publicaram dados ({d.evidence}). O sistema não paga
          sozinho. <strong>Decida como avançar</strong>; não pode alterar regras
          nem valores.
        </Alert>
      );
    case "RECLAMACAO":
      return (
        <Alert tone="info">
          O cliente contesta o resultado: {d.evidence}.{" "}
          <strong>Analise a evidência</strong> e decida; não pode alterar regras
          nem valores.
        </Alert>
      );
    case "SEGUNDA_OPINIAO":
      return (
        <Alert tone="info">
          Nenhuma fonte activou, mas a segunda opinião sinalizou este caso (
          {d.evidence}). O sistema não altera o valor sozinho (RN-85).{" "}
          <strong>Veja os indicadores</strong> e decida; não pode alterar regras
          nem valores.
        </Alert>
      );
    case "RISCO_DE_BASE": {
      const b = d.basisRisk;
      const mm = (v: number | null) => (v == null ? "n/d" : `${formatNumber(v)} mm`);
      const pct = (v: number | null, would: boolean) =>
        v ? `${would ? "pagaria" : "paga"} ${formatNumber(v)}%` : would ? "não pagaria" : "não paga";
      return (
        <Alert tone="warn">
          Possível perda sem pagamento (RN-88).{" "}
          {b ? (
            <>
              {b.season ? `Na época ${b.season}, ` : ""}a estação de referência, {b.referenceStation}, mediu{" "}
              <strong>{mm(b.referenceMm)}</strong> e {pct(b.referencePct, false)}. A estação vizinha, {b.neighbourStation}
              {b.neighbourDistanceKm != null ? `, a ${formatNumber(b.neighbourDistanceKm)} km` : ""}, mediu{" "}
              <strong>{mm(b.neighbourMm)}</strong> e {pct(b.neighbourPct, true)}.{" "}
            </>
          ) : (
            <>{d.evidence} </>
          )}
          O valor não muda (RN-82). <strong>Analise e responda ao agricultor</strong> em linguagem simples.
        </Alert>
      );
    }
    case "LIMITE_CARTEIRA":
      return (
        <Alert tone="info">
          Este caso é decidido pelo Gestor (RN-54). Aparece aqui só para
          leitura.
        </Alert>
      );
  }
}

/**
 * Diferença entre as fontes com valor, face à tolerância δ do conflito (RN-36) calibrada pela API.
 * Só leitura: ajuda a decidir, não muda valores (RN-82).
 */
function SourceGap({ d }: { d: ExceptionDetail }) {
  const withRain = d.claim.evidence.filter((e) => e.rainMm != null);
  if (withRain.length < 2) return null;
  const values = withRain.map((e) => e.rainMm!);
  const diff = Math.max(...values) - Math.min(...values);
  const delta = d.claim.conflictDeltaMm;
  const inside = delta != null ? diff <= delta : null;
  return (
    <Card
      className="tabular flex flex-wrap items-center gap-x-6 gap-y-2 p-[18px] text-sm"
      aria-label="Diferença entre fontes"
    >
      <span>
        <span className="text-text-2">Diferença entre fontes </span>
        <strong>{formatNumber(diff)} mm</strong>
      </span>
      {delta != null ? (
        <span>
          <span className="text-text-2">Tolerância δ (RN-36) </span>
          <strong>{formatNumber(delta)} mm</strong>
        </span>
      ) : null}
      {inside != null ? (
        <span className="flex items-center gap-1.5 font-semibold">
          {inside ? (
            <CircleCheck className="size-4 text-success" aria-hidden />
          ) : (
            <TriangleAlert className="size-4 text-warning" aria-hidden />
          )}
          {inside ? "Dentro da tolerância" : "Fora da tolerância"}
        </span>
      ) : null}
      <span>
        <span className="text-text-2">Limiar de activação </span>
        <strong>{formatNumber(d.claim.triggerMm)} mm</strong>
      </span>
    </Card>
  );
}

/** Previsão da apólice (RN-85, decisão 175): contexto para decidir, nunca evidência de pagamento (RN-82). */
function CaseForecast({ policyId }: { policyId: string }) {
  const q = usePolicyOutlook(policyId);
  if (!q.data) return null;
  return (
    <Card className="p-5">
      <RainOutlookCard
        o={q.data}
        audience="portal"
        title="Previsão até ao fim da época"
      />
    </Card>
  );
}

/**
 * O2 Caso e decisão. Só o Operador decide; o Gestor entra em modo leitura, sem botões de decisão (decisão 14).
 * A API valida o perfil de qualquer forma: aqui só se esconde.
 */
export function CaseScreen({ id }: { id: string }) {
  const router = useRouter();
  const role = useSession((s) => s.user?.role);
  const q = useExceptionCase(id);
  const c = q.data;
  const policy = usePolicy(c?.claim.policyId);
  const [done, setDone] = useState(false);

  if (q.isPending)
    return (
      <>
        <PageHeader title={`Caso ${id}`} crumbs={crumbs(id)} />
        <Card className="p-5 text-sm text-text-2" aria-busy>
          A carregar o caso…
        </Card>
      </>
    );
  if (q.isError || !c)
    return (
      <>
        <PageHeader title={`Caso ${id}`} crumbs={crumbs(id)} />
        <Alert tone="err">
          {done
            ? "Decisão registada."
            : q.error?.message || "Não foi possível carregar o caso."}{" "}
          <Link href="/operador" className="font-semibold underline">
            Voltar à fila
          </Link>
        </Alert>
      </>
    );

  const canDecide = role === "O" && !c.readOnly;
  const p = policy.data;
  const label = p
    ? `${p.id} · ${p.clientName} · ${p.municipio}`
    : c.policyLabel;

  return (
    <>
      <PageHeader title={`Caso ${id}`} crumbs={crumbs(id)} />

      <div className="flex flex-wrap items-center gap-3">
        <span className="flex items-center gap-2">
          <StatusBadge kind="exception" status={c.reason} size="lg" />
          <RuleTag rule={c.claim.rule} />
        </span>
        <Badge tone="neu" size="lg">
          {label}
        </Badge>
        <Badge tone="gray" size="lg">
          Capital {formatKz(c.claim.capital)}
        </Badge>
      </div>

      <Notice d={c} />

      <SourceGap d={c} />

      <section
        className="flex flex-wrap gap-4"
        aria-label="Evidências lado a lado"
      >
        {c.claim.evidence.map((e) => (
          <SourceEvidenceCard
            key={e.sourceId}
            evidence={e}
            triggerMm={c.claim.triggerMm}
            className="flex-[1_1_280px]"
          />
        ))}
        {c.claim.evidence.length === 0 ? (
          <Card className="flex-[1_1_280px] p-[18px] text-sm text-text-2">
            Sem evidências de fonte para este caso.
          </Card>
        ) : null}
        {c.extraCheck ? (
          <Card className="flex flex-[1_1_260px] flex-col gap-2.5 p-[18px]">
            <span className="flex items-center gap-2 font-bold">
              <Leaf className="size-[18px] text-secondary" aria-hidden />{" "}
              Verificação extra
            </span>
            <p className="text-sm leading-normal">
              {c.extraCheck.text
                .split("**")
                .map((part, i) =>
                  i % 2 ? <strong key={i}>{part}</strong> : part,
                )}
            </p>
            <p className="text-small text-text-2">{c.extraCheck.hint}</p>
          </Card>
        ) : null}
      </section>

      <CaseForecast policyId={c.claim.policyId} />

      <section
        className="flex flex-wrap gap-4"
        aria-label="Segunda opinião e perfil do campo"
      >
        <SecondOpinionPanel
          claimId={c.claim.id}
          policyId={c.claim.policyId}
          className="flex-[2_1_420px]"
        />
        <FarmProfileCard
          policyId={c.claim.policyId}
          compact
          className="flex-[1_1_300px]"
        />
      </section>

      {canDecide ? (
        <DecisionForm
          detail={c}
          onDone={() => {
            setDone(true);
            router.push(`/operador?decidido=${encodeURIComponent(id)}`);
          }}
        />
      ) : (
        <Alert tone="info">
          <span className="flex items-center gap-2">
            <Lock className="size-4 shrink-0" aria-hidden />
            {c.reason === "LIMITE_CARTEIRA" && role === "G" ? (
              <span>
                Modo leitura. A confirmação do limite de carteira faz-se no
                alerta do{" "}
                <Link href="/gestor" className="font-semibold underline">
                  Painel
                </Link>{" "}
                (RN-54).
              </span>
            ) : c.reason === "LIMITE_CARTEIRA" ? (
              <span>
                Modo leitura. O limite de carteira é decidido pelo Gestor
                (RN-54).
              </span>
            ) : (
              <span>
                Modo leitura. Só o Operador decide os casos da fila (RN-81).
              </span>
            )}
          </span>
        </Alert>
      )}

      <Card
        className="flex flex-col gap-3 p-[22px]"
        aria-label="Linha temporal"
      >
        <h2 className="text-section font-bold">Linha temporal</h2>
        <Timeline events={c.claim.timeline} label="Linha temporal" />
      </Card>
    </>
  );
}
