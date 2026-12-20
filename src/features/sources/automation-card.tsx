"use client";
import { CircleAlert, CircleCheck, CircleDashed, CircleMinus, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useJobs, useRunJob } from "@/lib/api";
import { useSession } from "@/stores/session";
import { formatDateTime } from "@/lib/format";
import type { AutomationJob, JobStatus } from "@/types";

const STATUS: Record<JobStatus, { label: string; tone: "ok" | "err" | "warn" | "gray"; Icon: typeof CircleCheck }> = {
  OK: { label: "Correu bem", tone: "ok", Icon: CircleCheck },
  FALHOU: { label: "Falhou", tone: "err", Icon: CircleAlert },
  SEM_DADOS: { label: "Sem dados novos", tone: "warn", Icon: CircleMinus },
  NUNCA: { label: "Ainda não correu", tone: "gray", Icon: CircleDashed },
};

/**
 * G7 e G2 · Recolha automática (decisão 180). Ninguém mede nem escreve a chuva: o backend recolhe as fontes,
 * verifica a qualidade, avalia no fim de cada janela, paga, avisa e refresca a previsão sozinho. Primeira camada:
 * uma frase e a próxima corrida; «Ver as tarefas» abre o detalhe. Sem a rota `/admin/jobs`, o cartão não aparece.
 */
export function AutomationCard({ compact = false }: { compact?: boolean }) {
  const { data, isError } = useJobs();
  const canRun = useSession((s) => s.user?.role) === "G";
  if (isError || !data?.length) return null;

  const failed = data.filter((j) => j.lastStatus === "FALHOU");
  const next = data
    .map((j) => j.nextRunAt)
    .filter((d): d is string => !!d)
    .sort()[0];
  const last = data
    .map((j) => j.lastRunAt)
    .filter((d): d is string => !!d)
    .sort()
    .at(-1);
  const ok = failed.length === 0;
  const Icon = ok ? CircleCheck : CircleAlert;

  return (
    <Card className="flex flex-col gap-3 p-5" aria-label="Recolha automática">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-section font-bold">Recolha automática</h2>
          <p className="text-sm text-text-2">
            A chuva é recolhida, verificada e avaliada sem ninguém a medir nem a escrever.
          </p>
        </div>
        <Badge tone={ok ? "ok" : "err"}>
          <Icon className="size-3.5" aria-hidden /> {ok ? "Tudo a correr" : `${failed.length} com falha`}
        </Badge>
      </div>
      <p className="tabular flex flex-wrap gap-x-4 gap-y-1 text-sm">
        <span>Última corrida: <strong>{last ? formatDateTime(last) : "n/d"}</strong></span>
        <span className="inline-flex items-center gap-1">
          <Clock className="size-3.5 text-text-2" aria-hidden /> Próxima: <strong>{next ? formatDateTime(next) : "n/d"}</strong>
        </span>
      </p>
      {failed.length ? (
        <p className="text-sm text-error">
          {failed.map((j) => `${j.label}${j.lastMessage ? `: ${j.lastMessage}` : ""}`).join(" · ")}
        </p>
      ) : null}
      {compact ? null : (
        <details className="group">
          <summary className="cursor-pointer text-sm font-semibold text-primary">Ver as tarefas ({data.length})</summary>
          <ul className="mt-3 flex flex-col divide-y divide-border">
            {data.map((j) => (
              <JobRow key={j.code} j={j} canRun={canRun} />
            ))}
          </ul>
          {canRun ? (
            <p className="mt-2 text-caption text-text-2">«Correr agora» só serve para recuperar uma falha: as tarefas correm sozinhas.</p>
          ) : null}
        </details>
      )}
    </Card>
  );
}

function JobRow({ j, canRun }: { j: AutomationJob; canRun: boolean }) {
  const s = STATUS[j.lastStatus];
  const run = useRunJob();
  const busy = run.isPending && run.variables === j.code;
  return (
    <li className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
      <div className="min-w-0">
        <p className="font-semibold">{j.label}</p>
        {j.description ? <p className="text-caption text-text-2">{j.description}</p> : null}
        <p className="tabular text-caption text-text-2">
          {j.lastRunAt ? `Última: ${formatDateTime(j.lastRunAt)}` : "Ainda não correu"}
          {j.nextRunAt ? ` · próxima: ${formatDateTime(j.nextRunAt)}` : ""}
          {j.lastMessage ? ` · ${j.lastMessage}` : ""}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Badge tone={s.tone} size="sm">
          <s.Icon className="size-3" aria-hidden /> {s.label}
        </Badge>
        {canRun ? (
          <button
            type="button"
            onClick={() => run.mutate(j.code)}
            disabled={run.isPending}
            className="min-h-10 cursor-pointer rounded-control px-2 text-caption font-semibold text-primary underline disabled:opacity-60"
          >
            {busy ? "A correr…" : "Correr agora"}
          </button>
        ) : null}
        {run.isError && run.variables === j.code ? <span className="text-caption text-error">Não correu.</span> : null}
      </div>
    </li>
  );
}
