"use client";
import { useState } from "react";
import Link from "next/link";
import { DecisionOptions, DECISION_OPTIONS, decisionSubmitLabel } from "@/components/domain/decision-options";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button-custom";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input, Select } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ApiRequestError, useDecide } from "@/lib/api";
import { formatKz, formatNumber } from "@/lib/format";
import type { DecisionKind, ExceptionDetail } from "@/types";

const MIN_JUSTIFICATION = 20; // RN-81
/** Palavras proibidas no texto para o agricultor (RN-89); a API recusa-as com PLAIN_LANGUAGE_VIOLATION. */
const FORBIDDEN = ["limiar", "indicador", "sinistro", "evento"];
const plain = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Rascunho da resposta ao agricultor nos casos de risco de base (decisão 197); o Operador revê antes de enviar. */
function draftReply(d: ExceptionDetail): string {
  const b = d.basisRisk;
  if (d.reason !== "RISCO_DE_BASE" || !b) return "";
  return `Na época ${b.season ?? "passada"}, a chuva na estação ${b.referenceStation}, que conta para o seu seguro, ficou dentro do normal, por isso não houve pagamento. Numa estação perto, a chuva foi menor. Registámos o seu caso para melhorar o seguro na sua zona.`;
}

/** Decisão do operador (O2): aprovar com uma fonte, recusar ou aguardar. Justificação ≥ 20 caracteres (RN-81). */
export function DecisionForm({ detail, onDone }: { detail: ExceptionDetail; onDone: () => void }) {
  const { claim } = detail;
  // Só se aprova com uma fonte que tenha valor de chuva.
  const sources = claim.evidence.filter((e) => e.rainMm != null);
  const options = sources.length ? DECISION_OPTIONS : DECISION_OPTIONS.filter((o) => o.value !== "APROVAR");
  const [decision, setDecision] = useState<DecisionKind>(options[0].value);
  const [sourceId, setSourceId] = useState(sources.find((s) => s.role === "PRINCIPAL")?.sourceId ?? sources[0]?.sourceId ?? "");
  const [waitUntil, setWaitUntil] = useState(detail.dueAt.slice(0, 10));
  const [justification, setJustification] = useState("");
  // RN-83: reclamações e risco de base levam resposta escrita ao agricultor (não em AGUARDAR).
  const needsReply = (detail.reason === "RECLAMACAO" || detail.reason === "RISCO_DE_BASE") && decision !== "AGUARDAR";
  const [clientReply, setClientReply] = useState(() => draftReply(detail));
  const [tried, setTried] = useState(false);
  const decide = useDecide(detail.id);

  const short = justification.trim().length < MIN_JUSTIFICATION;
  const missingDate = decision === "AGUARDAR" && !waitUntil;
  const missingReply = needsReply && clientReply.trim().length < MIN_JUSTIFICATION;
  const badWord = needsReply ? FORBIDDEN.find((w) => plain(clientReply).includes(w)) : undefined;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (short || missingDate || missingReply || badWord) return;
    decide.mutate(
      {
        decision,
        justification: justification.trim(),
        sourceId: decision === "APROVAR" ? sourceId : undefined,
        waitUntil: decision === "AGUARDAR" ? waitUntil : undefined,
        clientReply: needsReply ? clientReply.trim() : undefined,
      },
      { onSuccess: onDone },
    );
  };

  const apiError = decide.error instanceof ApiRequestError ? decide.error.body.message : decide.error ? "Erro ao registar a decisão." : null;

  return (
    <Card className="flex flex-col gap-4 p-[22px]" aria-label="Decisão">
      <h2 className="text-section font-bold">Decisão do operador</h2>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <DecisionOptions value={decision} onChange={setDecision} options={options} />

        {decision === "APROVAR" ? (
          <Field id="fonte" label="Fonte a usar" className="max-w-[420px]">
            <Select value={sourceId} onChange={(e) => setSourceId(e.target.value)}>
              {sources.map((s) => (
                <option key={s.sourceId} value={s.sourceId}>
                  {s.sourceName} · {formatNumber(s.rainMm!)} mm → {formatKz(s.payout)}
                </option>
              ))}
            </Select>
          </Field>
        ) : null}

        {decision === "AGUARDAR" ? (
          <Field id="prazo" label="Aguardar até" className="max-w-[220px]" error={tried && missingDate ? "Escolha uma data." : undefined}>
            <Input type="date" className="tabular" value={waitUntil} onChange={(e) => setWaitUntil(e.target.value)} />
          </Field>
        ) : null}

        <Field
          id="justificacao"
          label="Justificação (obrigatória)"
          error={tried && short ? "Escreva pelo menos 20 caracteres a explicar a decisão (RN-81)." : undefined}
        >
          <Textarea className="h-[110px] resize-y leading-[1.45]" value={justification} onChange={(e) => setJustification(e.target.value)} />
        </Field>

        {needsReply ? (
          <Field
            id="resposta"
            label="Resposta ao agricultor (obrigatória, vai por SMS e aviso)"
            help="Frases curtas, sem «limiar», «indicador», «sinistro» nem «evento». O valor não muda."
            error={
              tried && missingReply
                ? "Escreva pelo menos 20 caracteres para o agricultor (RN-83)."
                : badWord
                  ? `Troque a palavra «${badWord}» por linguagem simples (RN-89).`
                  : undefined
            }
          >
            <Textarea className="h-[110px] resize-y leading-[1.45]" value={clientReply} onChange={(e) => setClientReply(e.target.value)} />
          </Field>
        ) : null}

        {apiError ? <Alert tone="err">{apiError}</Alert> : null}

        <div className="flex flex-wrap items-center justify-end gap-2.5">
          <span className="text-small text-text-2">Fica registado na auditoria com o seu nome.</span>
          <Button asChild variant="tertiary">
            <Link href="/operador">Cancelar</Link>
          </Button>
          <Button type="submit" variant={decision === "RECUSAR" ? "danger" : "primary"} disabled={decide.isPending}>
            {decide.isPending ? "A registar…" : decisionSubmitLabel(decision)}
          </Button>
        </div>
      </form>
    </Card>
  );
}
