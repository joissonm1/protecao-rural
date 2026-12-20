"use client";
import { useState } from "react";
import { Check, CircleCheck, CircleDashed, Copy, FileQuestion, Satellite, Wind } from "lucide-react";
import { HashText } from "@/components/shared/rule-tag";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatInt, formatKz, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { SourceEvidence } from "@/types";

/**
 * Evidência de uma fonte de chuva: valor na janela, dias válidos, versão, hash e o resultado da curva.
 * Usado no G5 (sinistro) e no O2 (caso). `highlight` marca a fonte principal (borda 2 px azul).
 * Com `triggerMm`, mostra a distância ao limiar de activação (decisão 174): o Operador vê logo se a fonte
 * está perto da fronteira.
 */
export function SourceEvidenceCard({
  evidence: e,
  highlight = e.role === "PRINCIPAL",
  triggerMm,
  className,
}: {
  evidence: SourceEvidence;
  highlight?: boolean;
  triggerMm?: number;
  className?: string;
}) {
  const gap = triggerMm && e.rainMm != null ? e.rainMm - triggerMm : null;
  const Icon = e.role === "PRINCIPAL" ? Satellite : Wind;
  const coverage = Math.round((e.validDays.valid / e.validDays.total) * 100);

  return (
    <Card className={cn("flex flex-col gap-2.5 p-[18px]", highlight && "border-2 border-primary", className)}>
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 font-bold">
          <Icon className="size-[18px] text-info" aria-hidden />
          {e.sourceName}
        </span>
        <Badge tone={e.role === "PRINCIPAL" ? "neu" : "gray"}>{e.role === "PRINCIPAL" ? "Decide" : "Confirmação"}</Badge>
      </div>
      <div className="tabular">
        {e.rainMm != null ? (
          <>
            <span className="font-display text-number font-extrabold">{formatNumber(e.rainMm)}</span>{" "}
            <span className="text-text-2">mm ({e.period})</span>
          </>
        ) : (
          <span className="font-display text-number font-extrabold text-text-3" aria-label="Sem valor">
            n/d
          </span>
        )}
      </div>
      <dl className="tabular m-0 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-small">
        {gap != null ? (
          <>
            <dt className="text-text-2">Limiar de activação</dt>
            <dd className="m-0">
              {formatNumber(triggerMm!)} mm ·{" "}
              {Math.abs(gap) < 0.05 ? "no limiar" : `${formatNumber(Math.abs(gap))} mm ${gap > 0 ? "acima" : "abaixo"}`}
            </dd>
          </>
        ) : null}
        <dt className="text-text-2">Dias válidos</dt>
        <dd className="m-0">
          {formatInt(e.validDays.valid)} / {formatInt(e.validDays.total)} ({coverage}%)
        </dd>
        <dt className="text-text-2">Versão</dt>
        <dd className="m-0 font-mono text-caption">{e.version}</dd>
        <dt className="text-text-2">Hash</dt>
        <dd className="m-0 flex items-center gap-1.5">
          <HashText value={e.hash} />
          <CopyHash value={e.hash} />
        </dd>
      </dl>
      <Outcome e={e} />
    </Card>
  );
}

/** Resultado da curva para esta fonte. Estado = ícone + palavra (DS). */
function Outcome({ e }: { e: SourceEvidence }) {
  const base = "flex items-center gap-2 rounded-nav px-3 py-2.5 text-small font-semibold";
  if (e.rainMm == null)
    return (
      <div className={cn(base, "bg-neutral-bg text-text-2")}>
        <FileQuestion className="size-4 shrink-0" aria-hidden />
        Sem avaliação: cobertura insuficiente
      </div>
    );
  if (!e.activates)
    return (
      <div className={cn(base, "bg-neutral-bg text-text-2")}>
        <CircleDashed className="size-4 shrink-0" aria-hidden />
        Não activa: {formatNumber(0, 0)}% → {formatKz(0)}
      </div>
    );
  return (
    <div className={cn(base, "bg-warning-bg text-warning-fg")}>
      <CircleCheck className="size-4 shrink-0" aria-hidden />
      Activa: {formatNumber(e.payoutPct, 2)}% → {formatKz(e.payout)}
    </div>
  );
}

function CopyHash({ value }: { value: string }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setDone(true);
      setTimeout(() => setDone(false), 1500);
    } catch {
      /* sem permissão da área de transferência: o hash continua visível */
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={done ? "Hash copiado" : "Copiar hash"}
      className="flex size-7 cursor-pointer items-center justify-center rounded-nav text-primary hover:bg-primary-tint"
    >
      {done ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
    </button>
  );
}
