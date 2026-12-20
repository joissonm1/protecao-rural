"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sprout } from "lucide-react";
import type { Kz } from "@/types";
import { useActiveProduct, useClientPolicies, useCreateQuote, useFarms } from "@/lib/api";
import { formatDate, formatInt, formatNumber } from "@/lib/format";
import { payoutKz } from "@/components/domain/payout";
import { cropName, explain, moreLess, previewMax, previewNoPay } from "@/lib/copy/direction";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button-custom";
import { cn } from "@/lib/utils";
import { isStepTable, stepRowIndex } from "@/lib/payout-steps";
import {
  CLIENT_DEMO,
  CapitalSelector,
  ClientPage,
  ClosedState,
  ErrorAlert,
  HistoryGrid,
  KzAmount,
  PayoutTable,
  PlainExplanationBlock,
  PremiumBreakdownBlock,
  dayMonthLong,
  errorCode,
  historyExamples,
  mmValue,
  monthName,
  rainScale,
  rowFor,
  seasonOf,
  useClientNow,
} from "../shared";
import { farmLabelOf } from "./farm-label";

/** C3: escolher o capital e ver prémio, resumo em duas camadas da API (RN-89), tabela "se chover → recebe", histórico e risco de base (RN-10 a RN-13). */
export function SimularScreen() {
  const router = useRouter();
  const farms = useFarms();
  const createQuote = useCreateQuote();
  const now = useClientNow();
  const policies = useClientPolicies();
  // A lavra mais recente ainda sem apólice nesta campanha (RN-05); só se todas estiverem protegidas, a mais recente.
  const sorted = [...(farms.data ?? [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const covered = (id: string) => policies.data?.some((x) => x.farm.id === id && x.status !== "ENCERRADA" && x.status !== "CANCELADA");
  const farm = sorted.find((f) => !covered(f.id)) ?? sorted[0] ?? null;
  // O produto é o da zona e da cultura da lavra (decisão 174). Com mais de um (feijão: 1.ª e 2.ª época), escolhe-se aqui.
  const [productId, setProductId] = useState<string | null>(null);
  const product = useActiveProduct(farm?.id, productId);
  const p = product.data;
  const [capital, setCapital] = useState<Kz | null>(null);
  const [rain, setRain] = useState<number | null>(null);

  useEffect(() => {
    if (farms.data && !farms.data.length) router.replace("/lavra");
  }, [farms.data, router]);

  useEffect(() => {
    if (!p) return;
    setCapital((c) => c ?? p.capitalOptions[p.capitalOptions.length - 1] ?? null);
    // Limites em % da normal: os mm só chegam com a simulação (estação da lavra); a régua espera por ela.
    if (p.triggerMm > 0) setRain((r) => r ?? Math.round((p.triggerMm + p.exitMm) / 2 / 10) * 10);
  }, [p]);

  // Com o backend real, quem decide se a subscrição está aberta é a API (JANELA_FECHADA), pelo relógio dela,
  // que pode estar simulado (G9). O relógio do computador só serve no modo de demonstração com mocks.
  const closedByClock = CLIENT_DEMO && p ? now < Date.parse(p.subscriptionOpen) || now > Date.parse(p.subscriptionClose) : false;
  const { mutate } = createQuote;
  const chosenProduct = p?.id ?? null;
  useEffect(() => {
    if (farm && capital && chosenProduct && !closedByClock) mutate({ farmId: farm.id, capital, productId: chosenProduct });
  }, [farm?.id, capital, chosenProduct, closedByClock, mutate]); // eslint-disable-line react-hooks/exhaustive-deps

  const quote = createQuote.data && createQuote.data.capital === capital ? createQuote.data : null;
  // Os limites em mm da lavra: os da simulação (estação de referência) ou, sem ela, os do produto.
  const T = quote?.triggerMm || p?.triggerMm || 0;
  const E = quote?.exitMm || p?.exitMm || 0;
  const excess = p?.direction === "EXCESSO";
  useEffect(() => {
    if (T > 0) setRain((r) => r ?? Math.round((T + E) / 2 / 10) * 10);
  }, [T, E]);

  if (p && (closedByClock || errorCode(createQuote.error) === "JANELA_FECHADA")) {
    return (
      <ClientPage title="Simular o seguro" back="/cliente">
        <ClosedState product={p} />
      </ClientPage>
    );
  }

  const scale = T > 0 ? rainScale(T, E) : null;
  // Degraus do Anexo A.5: o valor e a linha vêm da tabela da API, com a regra do motor. Sem degraus, a curva (SPEC §3.2).
  const steps = quote && isStepTable(quote.table) ? quote.table : null;
  const stepIdx = steps && rain !== null ? stepRowIndex(steps, rain, excess) : -1;
  const payout = steps ? steps[stepIdx]?.payout ?? 0 : p && capital && rain !== null && T > 0 ? payoutKz(capital, rain, T, E, p.curve, p.curveSteps) : 0;
  const full = steps ? stepIdx === steps.length - 1 : rain !== null && T > 0 && (excess ? rain >= E : rain <= E);
  const farmerPct = p ? 100 - p.subsidyPct : 0;
  // O histórico (contagens de épocas) vem da simulação; o produto só o traz quando a API o tiver.
  const history = quote?.history ?? p?.history ?? null;
  const examples = p && history ? historyExamples(history, seasonOf(p.windowStart)) : [];

  return (
    <ClientPage
      title="Simular o seguro"
      back="/lavra"
      extra={p?.demo ? <Badge tone="gray">Valores de demonstração</Badge> : null}
      footer={
        quote ? (
          <Button asChild className="w-full">
            <Link href={`/adesao/${quote.id}`}>Continuar para aderir</Link>
          </Button>
        ) : (
          <Button className="w-full" disabled>
            {createQuote.isPending ? "A calcular…" : "Continuar para aderir"}
          </Button>
        )
      }
    >
      {farm ? (
        <div className="flex items-center gap-3 rounded-[24px] bg-surface-muted px-3.5 py-3">
          <Sprout className="size-5 text-secondary" aria-hidden />
          <div className="flex-1 text-sm">
            <strong>Lavra em {farm.municipio}</strong> · {farmLabelOf(farm.areaHa)} ha · {cropName(farm.crop)}
            {farm.referencePoint ? <span className="block text-small text-text-2">Chuva medida na estação {farm.referencePoint}</span> : null}
          </div>
          <Link href="/lavra" className="flex min-h-12 items-center px-1 text-sm font-semibold">
            Mudar
          </Link>
        </div>
      ) : null}

      {p?.alternatives && p.alternatives.length > 1 ? (
        <fieldset className="m-0 border-0 p-0">
          <legend className="mb-3 font-display text-section font-bold">Que época quer proteger?</legend>
          <div className="flex flex-col gap-2">
            {p.alternatives.map((a) => {
              const on = a.id === p.id;
              return (
                <label
                  key={a.id}
                  className={cn(
                    "flex min-h-14 cursor-pointer flex-col justify-center rounded-card bg-surface px-4 py-3 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--focus)]",
                    on ? "border-2 border-primary" : "border border-text-3",
                  )}
                >
                  <input type="radio" name="epoca" value={a.id} checked={on} onChange={() => { setProductId(a.id); setRain(null); }} className="sr-only" />
                  <span className="font-semibold">{a.name}</span>
                  {a.windowLabel ? <span className="text-small text-text-2">{a.windowLabel}</span> : null}
                </label>
              );
            })}
          </div>
        </fieldset>
      ) : null}

      {p ? <CapitalSelector options={p.capitalOptions} value={capital} onChange={setCapital} /> : <div className="h-28 animate-pulse rounded-card bg-primary-tint" />}

      <div aria-live="polite">
        <ErrorAlert error={createQuote.error} />
      </div>

      <section aria-label="Prémio" aria-busy={!quote} className="flex flex-col gap-3 rounded-[24px] bg-surface-muted p-[18px]">
        <div className="label-caps">O que paga</div>
        {quote && p ? (
          <>
            <div className="flex items-baseline gap-2 text-primary">
              <KzAmount value={quote.premium.farmer} />
              <span className="text-sm text-text-2">uma vez</span>
            </div>
            <div aria-hidden className="flex h-2.5 overflow-hidden rounded-chip bg-primary-tint">
              <span className="bg-primary" style={{ width: `${farmerPct}%` }} />
            </div>
            <div className="flex flex-wrap justify-between gap-2 text-sm">
              <span>
                <strong className="tabular">{formatInt(quote.premium.farmer)} Kz</strong> você ({formatNumber(farmerPct, 0)}%)
              </span>
              <span className="text-text-2">
                <strong className="text-text tabular">{formatInt(quote.premium.sponsor)} Kz</strong> patrocinador ({formatNumber(p.subsidyPct, 0)}%)
              </span>
            </div>
            <p className="text-small text-text-2 tabular">
              Prémio total {formatInt(quote.premium.total)} Kz ({formatNumber((quote.premium.total / quote.capital) * 100, 1)}% do capital).
            </p>
            {quote.breakdown ? <PremiumBreakdownBlock breakdown={quote.breakdown} capital={quote.capital} /> : null}
          </>
        ) : (
          <div className="h-24 animate-pulse rounded-control bg-surface-muted" />
        )}
      </section>

      {quote?.explanation ? <PlainExplanationBlock explanation={quote.explanation} /> : null}

      {p && scale && rain !== null && capital && T > 0 ? (
        <section aria-label="Quanto pode receber" className="flex flex-col gap-3.5 rounded-[24px] bg-surface-muted p-[18px]">
          <div className="label-caps">Quanto pode receber</div>
          <p className="text-[15px] leading-normal">
            Medimos a chuva na sua zona de{" "}
            <strong>
              {dayMonthLong(p.windowStart)} a {dayMonthLong(p.windowEnd)}
            </strong>
            .
            {quote?.normalMm ? (
              <>
                {" "}
                Num ano normal chovem <strong className="tabular">{formatInt(Math.round(quote.normalMm))} mm</strong>
                {quote.referencePoint ? <> na estação {quote.referencePoint}</> : null}.
              </>
            ) : null}
          </p>
          <div className="flex flex-col gap-2">
            <label htmlFor="chuva" className="flex justify-between text-sm font-semibold">
              <span>Experimente: se chover</span>
              <span className="text-info-fg tabular">{rain} mm</span>
            </label>
            {/* Linha vermelha do limite sobre a régua (decisão 149). */}
            <div className="relative">
              <span
                aria-hidden
                className="pointer-events-none absolute top-2 bottom-2 w-[3px] -translate-x-1/2 rounded-full bg-error"
                style={{ left: `calc(8px + (100% - 16px) * ${Math.min(1, Math.max(0, (T - scale.min) / (scale.max - scale.min)))})` }}
              />
              <input
                id="chuva"
                type="range"
                min={scale.min}
                max={scale.max}
                step={5}
                value={rain}
                onChange={(e) => setRain(Number(e.target.value))}
                className="relative h-12 w-full accent-[var(--color-chart-rain)]"
              />
            </div>
            <div aria-hidden className="flex justify-between text-caption text-text-2 tabular">
              <span>{scale.min} mm</span>
              <span className="font-bold text-error">Limite {formatNumber(T, T % 1 ? 1 : 0)} mm</span>
              <span>{scale.max} mm</span>
            </div>
          </div>
          <div
            aria-live="polite"
            className={cn("flex flex-col gap-1 rounded-card px-4 py-3.5", payout > 0 ? "bg-primary text-white" : "bg-surface text-text")}
          >
            <KzAmount value={payout} size="md" />
            <span className="text-sm">
              {payout === 0 ? previewNoPay(p.direction) : full ? previewMax(p.direction) : moreLess(p.direction)}
            </span>
          </div>
          {quote ? <PayoutTable rows={quote.table} highlight={steps ? stepIdx : rowFor(quote.table, rain)} caption="Tabela de indemnização" /> : null}
        </section>
      ) : null}

      {p && history && history.totalYears > 0 ? (
        <section aria-label="Histórico" className="flex flex-col gap-3 rounded-[24px] bg-surface-muted p-[18px]">
          <div className="label-caps">Nos anos passados</div>
          <p className="text-base leading-[1.45]">
            Em{" "}
            <strong>
              {history.paidYears} dos últimos {history.totalYears} anos
            </strong>{" "}
            este seguro teria pago.
          </p>
          {history.seasons.length ? <HistoryGrid history={history} examples={examples} /> : null}
          <p className="text-small text-text-2">
            {examples.length ? `Exemplos: ${examples.map((e) => `${e.season} (${mmValue(Math.round(e.rainMm))} mm)`).join(" e ")}. ` : ""}
            {history.seasons.length ? `Chuva medida desde ${history.seasons[0].season.slice(0, 4)}` : "Teste com a chuva histórica da sua zona"} ({p.primarySource}).
          </p>
        </section>
      ) : null}

      {p && T > 0 ? (
        <section aria-label="Como funciona" className="flex flex-col gap-2 rounded-[24px] bg-surface-muted p-[18px]">
          <div className="label-caps">Como funciona</div>
          <p className="text-[15px] leading-normal">
            {explain(p.direction, p.crop || farm?.crop || "", monthName(p.windowStart), monthName(p.windowEnd), formatNumber(T, T % 1 ? 1 : 0))} Não precisa de chamar ninguém: o
            pagamento chega ao seu telemóvel.
          </p>
        </section>
      ) : null}

      <Alert tone="warn" className="text-sm">
        <strong>Atenção:</strong> o seguro olha para a chuva da zona, não para a sua lavra. Pode chover pouco na sua lavra e mais na zona
        medida. Se isso acontecer, pode reclamar e o caso é analisado.
      </Alert>
      {quote ? <p className="text-small text-text-2">Simulação válida 7 dias, até {formatDate(quote.validUntil)}.</p> : null}
    </ClientPage>
  );
}
