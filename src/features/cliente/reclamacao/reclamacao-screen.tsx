"use client";
import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FileText, MessageSquareText } from "lucide-react";
import type { ComplaintReason } from "@/types";
import { useCreateComplaint } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { lossCause } from "@/lib/copy/direction";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button-custom";
import { Field } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { ClientPage, ErrorAlert, StateScreen, apiError, useMainPolicy } from "../shared";

const REASONS: { value: ComplaintReason; label: string }[] = [
  { value: "PERDI_COLHEITA", label: "Perdi a colheita e não recebi" },
  { value: "RECEBI_MENOS", label: "Recebi menos do que esperava" },
  { value: "OUTRO", label: "Outro problema" },
];

/** C8: reclamação (RN-84): motivo + texto; resposta até à data devolvida pela API. */
export function ReclamacaoScreen() {
  const params = useSearchParams();
  const { policy: main, policies, isLoading } = useMainPolicy();
  const policy = policies.find((p) => p.id === params.get("apolice")) ?? main;
  const create = useCreateComplaint();
  const [reason, setReason] = useState<ComplaintReason>("PERDI_COLHEITA");
  const [text, setText] = useState("");

  if (!isLoading && !policy) {
    return (
      <ClientPage title="Fazer uma reclamação" back="/notificacoes" aside={false}>
        <StateScreen icon={FileText} tone="gray" title="Ainda não tem apólice" actions={<Button asChild className="w-full"><Link href="/simular">Simular o seguro</Link></Button>}>
          <p>As reclamações são sobre uma apólice.</p>
        </StateScreen>
      </ClientPage>
    );
  }

  if (create.data) {
    return (
      <ClientPage title="Fazer uma reclamação" back="/notificacoes">
        <StateScreen
          icon={MessageSquareText}
          tone="ok"
          title="Reclamação recebida"
          actions={
            <Button asChild className="w-full">
              <Link href="/notificacoes">Ver os avisos</Link>
            </Button>
          }
        >
          <p>A sua reclamação está em análise. Resposta até {formatDate(create.data.answerBy)}.</p>
          <p className="mt-2 text-small tabular">N.º {create.data.id}</p>
        </StateScreen>
      </ClientPage>
    );
  }

  const textErr = apiError(create.error)?.code === "TEXTO_CURTO" ? apiError(create.error)!.message : undefined;
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!policy) return;
    create.mutate({ policyId: policy.id, reason, text });
  };

  return (
    <ClientPage title="Fazer uma reclamação" back="/notificacoes">
      <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
        <p className="text-base leading-normal">
          Se perdeu a colheita {policy ? lossCause(policy.direction) : "por causa da chuva"} e o seguro não pagou, conte-nos. Um técnico vai ver outras fontes de dados.
        </p>
        {policy && policies.length > 1 ? <p className="text-small text-text-2 tabular">Apólice {policy.id}</p> : null}
        <fieldset className="m-0 flex flex-col gap-2.5 border-0 p-0">
          <legend className="mb-1.5 text-sm font-semibold">O que aconteceu?</legend>
          {REASONS.map((r) => (
            <label
              key={r.value}
              className={cn(
                "flex min-h-12 cursor-pointer items-center gap-3 rounded-card bg-surface p-3.5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--focus)]",
                reason === r.value ? "border-2 border-primary" : "border border-border",
              )}
            >
              <input type="radio" name="motivo" value={r.value} checked={reason === r.value} onChange={() => setReason(r.value)} className="size-5 accent-primary" />
              {r.label}
            </label>
          ))}
        </fieldset>
        <Field id="txt" label="Explique em poucas palavras" help="Pode também pedir ajuda à sua cooperativa." error={textErr}>
          <Textarea className="h-[120px] resize-none leading-[1.45]" value={text} onChange={(e) => setText(e.target.value)} />
        </Field>
        <Alert tone="info">Resposta em até 10 dias. Vai receber um SMS com a decisão.</Alert>
        <div aria-live="assertive">{create.error && !textErr ? <ErrorAlert error={create.error} /> : null}</div>
        <Button type="submit" className="w-full" disabled={create.isPending || !policy}>
          {create.isPending ? "A enviar…" : "Enviar reclamação"}
        </Button>
      </form>
    </ClientPage>
  );
}
