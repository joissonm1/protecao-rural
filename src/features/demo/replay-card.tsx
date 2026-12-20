"use client";
import Link from "next/link";
import { CircleCheck, Play, TriangleAlert, UserCheck, Zap } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { Button } from "@/components/ui/button-custom";
import { Card } from "@/components/ui/card";
import { useReplayStatus, useRunEvaluation, useStartReplay } from "@/lib/api";
import { formatMm } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ReplaySeason } from "@/types";

/**
 * Épocas que o backend aceita (`REPLAY_SEASONS` em `demo.dto.ts`), as duas da estação Cela EEAC (milho do Cuanza Sul).
 * Sem valores aqui: a chuva e o resultado aparecem depois de correr a época, como a API os calcula (regra 1).
 */
type Scenario = "ACTIVA" | "NAO_ACTIVA" | "OPERADOR";
const SEASONS: { season: ReplaySeason; label: string; hint: string; scenario: Scenario }[] = [
  { season: "2016/17", label: "seca", hint: "Ano seco na Cela: deve activar", scenario: "ACTIVA" },
  { season: "1999/00", label: "normal", hint: "Ano com chuva normal: não deve activar", scenario: "NAO_ACTIVA" },
  // Decisão 197: caso real de risco de base. Cela EEAC não paga; a Cela Bambuca, a 18,5 km, pagaria 25%.
  {
    season: "2013/14",
    label: "risco de base",
    hint: "Na Cela EEAC não activa, mas na estação vizinha activaria: vai ao Operador",
    scenario: "OPERADOR",
  },
];
const SCENARIO: Record<Scenario, { tone: NonNullable<BadgeProps["tone"]>; text: string }> = {
  ACTIVA: { tone: "warn", text: "Cenário com activação" },
  NAO_ACTIVA: { tone: "ok", text: "Cenário sem activação" },
  OPERADOR: { tone: "info", text: "Vai para o Operador" },
};

/** G9 · Repetir uma época histórica e avaliar a janela. O resultado sai do motor da API, com o produto em vigor. */
export function ReplayCard() {
  const status = useReplayStatus();
  const start = useStartReplay();
  const evaluate = useRunEvaluation();
  const s = status.data;
  const pct = s ? Math.round((s.decade / s.totalDecades) * 100) : 0;

  return (
    <Card className="flex flex-[2_1_520px] flex-col gap-3.5 p-[22px]" aria-label="Repetir época">
      <h2 className="flex items-center gap-2 text-section font-bold">
        <Play className="size-5 text-primary" aria-hidden /> Repetir uma época histórica
      </h2>

      <div role="group" aria-label="Épocas" className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3">
        {SEASONS.map(({ season, label, hint, scenario }) => {
          const on = s?.season === season;
          const sc = SCENARIO[scenario];
          return (
            <button
              key={season}
              type="button"
              aria-pressed={on}
              disabled={start.isPending}
              onClick={() => start.mutate(season)}
              className={cn(
                "flex cursor-pointer flex-col items-start gap-1.5 rounded-card bg-surface p-4 text-left text-text hover:bg-primary-tint/30",
                on ? "border-2 border-primary" : "border border-border",
              )}
            >
              <strong>
                {season} · {label}
              </strong>
              <span className="text-small text-text-2">{hint}</span>
              <Badge tone={sc.tone}>
                {scenario === "ACTIVA" ? (
                  <TriangleAlert aria-hidden />
                ) : scenario === "OPERADOR" ? (
                  <UserCheck aria-hidden />
                ) : (
                  <CircleCheck aria-hidden />
                )}
                {sc.text}
              </Badge>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="tabular flex justify-between text-sm">
          <span>{s?.season ? `Década ${s.decade} de ${s.totalDecades} · ${s.season}` : "Nenhuma época em repetição"}</span>
          {s?.season ? <strong>{formatMm(s.rainMm)}</strong> : null}
        </div>
        <div
          role="progressbar"
          aria-label="Progresso da repetição"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          className="h-2.5 overflow-hidden rounded-chip bg-primary-tint"
        >
          <span className="block h-full bg-primary transition-[width]" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <Button onClick={() => s?.season && evaluate.mutate(s.season)} disabled={evaluate.isPending || !s?.season}>
          <Zap aria-hidden /> Avaliar a janela agora
        </Button>
        <span className="text-small text-text-2">Idempotente: correr de novo mostra «duplicado rejeitado».</span>
      </div>

      {evaluate.data ? (
        <Alert tone={evaluate.data.duplicate ? "info" : "ok"}>
          {evaluate.data.duplicate ? "Duplicado rejeitado (RN-51): devolveu o sinistro " : "Sinistro criado: "}
          <Link href={`/gestor/sinistros/${evaluate.data.claimId}`} className="font-semibold underline">
            {evaluate.data.claimId}
          </Link>
          .
        </Alert>
      ) : null}
      {evaluate.isError || start.isError ? <Alert tone="err">Não foi possível executar o pedido. Tente de novo.</Alert> : null}
    </Card>
  );
}
