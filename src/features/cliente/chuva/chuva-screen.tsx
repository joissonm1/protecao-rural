"use client";
import Link from "next/link";
import { CloudRain, SearchCheck, Satellite, ShieldCheck } from "lucide-react";
import { useClientPolicy, usePolicyClaims, useRainIndex } from "@/lib/api";
import { formatDate, formatDateTime, formatKz } from "@/lib/format";
import { resultNone, resultRain } from "@/lib/copy/direction";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button-custom";
import { ClientPage, ErrorAlert, NormalDiffBadge, RainGauge, StateScreen, dayMonthLong, mmValue, useClientNow } from "../shared";
import { DekadChart } from "./dekad-chart";

const WEEK_MS = 7 * 86_400_000;

/** C6: chuva acumulada vs normal, décadas, limites e fonte. Durante a época não há decisão de pagamento. */
export function ChuvaScreen({ policyId }: { policyId: string }) {
  const idx = useRainIndex(policyId);
  const policy = useClientPolicy(policyId);
  const claims = usePolicyClaims(policyId);
  const now = useClientNow();
  const r = idx.data;
  const p = policy.data;

  if (r?.pendingConfirmation) {
    return (
      <ClientPage title="Chuva na minha zona" back={`/apolices/${policyId}`}>
        <StateScreen
          icon={SearchCheck}
          tone="info"
          title="Estamos a confirmar os dados"
          actions={
            <Button asChild className="w-full">
              <Link href={`/apolices/${policyId}`}>Ver a minha apólice</Link>
            </Button>
          }
        >
          <p>
            {r.pendingConfirmation.reason === "CONFLITO_FONTES"
              ? `As fontes de chuva da sua zona não concordam. Um técnico está a analisar. Resposta até ${formatDate(r.pendingConfirmation.answerBy)}.`
              : `Os dados da sua zona estão a ser confirmados. Resposta até ${formatDate(r.pendingConfirmation.answerBy)}.`}
          </p>
        </StateScreen>
      </ClientPage>
    );
  }

  const claim = claims.data?.[0];
  const weeks = p ? Math.max(1, Math.ceil((Date.parse(p.windowEnd) - now) / WEEK_MS)) : null;

  return (
    <ClientPage
      title="Chuva na minha zona"
      back={`/apolices/${policyId}`}
      extra={r?.simulated ? <Badge tone="warn">SIMULADO</Badge> : null}
    >
      <ErrorAlert error={idx.error} />
      {r && p ? (
        <>
          <div className="flex flex-col gap-1.5">
            <p className="text-sm text-text-2">Chuva desde {dayMonthLong(p.windowStart)}</p>
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="font-display text-display leading-none font-extrabold tabular">{mmValue(r.accumulatedMm)}</span>
              <span className="text-[18px] font-semibold">mm</span>
              {r.phase !== "ANTES_DA_EPOCA" ? (
                <NormalDiffBadge accumulatedMm={r.accumulatedMm} normalMm={r.normalToDateMm} />
              ) : null}
            </div>
            {r.phase !== "ANTES_DA_EPOCA" ? (
              <p className="text-base">
                Até hoje choveu <strong className="tabular">{mmValue(r.accumulatedMm)} mm</strong>. O normal até hoje é{" "}
                <span className="tabular">{mmValue(r.normalToDateMm)} mm</span>.
              </p>
            ) : null}
          </div>
          <div className="rounded-card border border-border bg-surface px-4 py-4">
            <RainGauge accumulatedMm={r.accumulatedMm} triggerMm={r.triggerMm} exitMm={r.exitMm} direction={p.direction} />
          </div>
          <div className="rounded-card border border-border bg-surface px-3 pt-4 pb-2">
            <DekadChart dekads={r.dekads} />
          </div>
          <div aria-live="polite">
            {r.phase === "ANTES_DA_EPOCA" ? (
              <Alert tone="info">A {dayMonthLong(p.windowStart)} começamos a medir a chuva da sua zona e avisamos por SMS.</Alert>
            ) : r.phase === "DURANTE" ? (
              <Alert tone="info">
                Ainda faltam {weeks} {weeks === 1 ? "semana" : "semanas"}. <strong>Por agora não há decisão de pagamento</strong>: o resultado
                sai depois de {dayMonthLong(p.windowEnd)}.
              </Alert>
            ) : claim && claim.rainMm !== null ? (
              claim.amount ? (
                <Alert tone="ok">
                  {resultRain(p.direction, Math.round(claim.rainMm))}. Vai receber {formatKz(claim.amount)}.{" "}
                  <Link href="/notificacoes" className="font-semibold">
                    Ver os avisos
                  </Link>
                </Alert>
              ) : (
                <Alert tone="info">{resultNone(p.direction, Math.round(claim.rainMm))}</Alert>
              )
            ) : (
              <Alert tone="info">O resultado da época está a ser calculado.</Alert>
            )}
          </div>
          <div className="flex flex-col gap-2 rounded-card border border-border bg-surface px-4 py-3.5">
            <div className="flex items-center gap-2.5">
              <Satellite className="size-5 text-primary" aria-hidden />
              <span>
                <strong>Satélite {r.source}</strong> · ponto da sua lavra
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="size-5 text-success" aria-hidden />
              <span>
                Confirmado com <strong>{r.confirmationSource}</strong>
              </span>
            </div>
            <p className="text-caption text-text-2">Última actualização: {formatDateTime(r.updatedAt).replace(" ", ", ")}</p>
          </div>
        </>
      ) : !idx.error ? (
        <div className="flex h-80 animate-pulse items-center justify-center rounded-card bg-primary-tint">
          <CloudRain className="size-8 text-primary" aria-hidden />
        </div>
      ) : null}
    </ClientPage>
  );
}
