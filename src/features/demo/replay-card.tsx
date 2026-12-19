"use client";
import Link from "next/link";
import { CircleCheck, Play, TriangleAlert, Zap, Info } from "lucide-react";
import { payoutKz } from "@/components/domain/payout";
import { Alert } from "@/components/ui/alert";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { Button } from "@/components/ui/button-custom";
import { Card } from "@/components/ui/card";
import { useProducts, useReplayStatus, useRunEvaluation, useStartReplay } from "@/lib/api";
import { formatKz, formatMm } from "@/lib/format";
import { cn } from "@/lib/utils";
import { REPLAY_SEASON_RAIN } from "@/mocks/constants";
import type { ReplaySeason } from "@/types";

/** Épocas do G9 (textos das telas). `risk`: época usada só para testar o risco de base. */
const SEASONS: { season: ReplaySeason; label: string; risk?: boolean }[] = [
  { season: "2010/11", label: "normal" },
  { season: "2018/19", label: "seca" },
  { season: "2023/24", label: "perto do limiar", risk: true },
];

/** G9 · Repetir uma época histórica e avaliar a janela. O resultado em Kz sai da curva do produto em vigor. */
export function ReplayCard() {
  const status = useReplayStatus();
  const products = useProducts();
  const start = useStartReplay();
  const evaluate = useRunEvaluation();

  const live = products.data?.flatMap((p) => p.versions).find((v) => v.status === "PUBLICADA")?.params;
  const kzFor = (rain: number) => (live ? payoutKz(live.capitalMax, rain, live.triggerMm, live.exitMm, live.curve, live.curveSteps) : null);
  const s = status.data;
  const pct = s ? Math.round((s.decade / s.totalDecades) * 100) : 0;

  return (
    <Card className="flex flex-[2_1_520px] flex-col gap-3.5 p-[22px]" aria-label="Repetir época">
      <h2 className="flex items-center gap-2 text-section font-bold">
        <Play className="size-5 text-primary" aria-hidden /> Repetir uma época histórica
      </h2>

      <div role="group" aria-label="Épocas" className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3">
        {SEASONS.map(({ season, label, risk }) => {
          const rain = REPLAY_SEASON_RAIN[season];
          const kz = kzFor(rain);
          const on = s?.season === season;
          const tone: BadgeProps["tone"] = risk ? "info" : kz ? "warn" : "ok";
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
              <span className="tabular text-small text-text-2">
                {risk ? "Teste de risco de base" : `${formatMm(rain)} → ${kz != null ? formatKz(kz) : "…"}`}
              </span>
              <Badge tone={tone}>
                {risk ? <Info aria-hidden /> : kz ? <TriangleAlert aria-hidden /> : <CircleCheck aria-hidden />}
                {risk ? "Opcional" : `Demo 6 · ${kz ? "com" : "sem"} activação`}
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
