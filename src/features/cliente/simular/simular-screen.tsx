"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Ban, CalendarX, Sprout } from "lucide-react";
import type { Kz, Quote } from "@/types";
import { previewPremium, previewTable } from "@/lib/sim/preview";
import { KYC_LABEL } from "@/lib/kyc/ownership";
import {
  useActiveProduct,
  useClientPolicies,
  useCreateQuote,
  useFarms,
} from "@/lib/api";
import { formatDate, formatInt, formatNumber } from "@/lib/format";
import { cropName, explain } from "@/lib/copy/direction";
import { NOT_SOLD_HERE, QUOTE_BLOCKED_CODE, quoteBlockedText } from "@/lib/copy/quote-blocked";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button-custom";
import { cn } from "@/lib/utils";
import {
  CLIENT_DEMO,
  CapitalSelector,
  ClientPage,
  ClosedState,
  ErrorAlert,
  FormulaCard,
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
  const sorted = [...(farms.data ?? [])].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
  const covered = (id: string) =>
    policies.data?.some(
      (x) =>
        x.farm.id === id &&
        x.status !== "ENCERRADA" &&
        x.status !== "CANCELADA",
    );
  const farm = sorted.find((f) => !covered(f.id)) ?? sorted[0] ?? null;
  // O produto é o da zona e da cultura da lavra (decisão 174). Com mais de um (feijão: 1.ª e 2.ª época), escolhe-se aqui.
  const [productId, setProductId] = useState<string | null>(null);
  const product = useActiveProduct(farm?.id, productId);
  const p = product.data;
  const [capital, setCapital] = useState<Kz | null>(null);

  useEffect(() => {
    if (farms.data && !farms.data.length) router.replace("/lavra");
  }, [farms.data, router]);

  useEffect(() => {
    if (!p) return;
    setCapital(
      (c) => c ?? p.capitalOptions[p.capitalOptions.length - 1] ?? null,
    );
  }, [p]);

  // Com o backend real, quem decide se a subscrição está aberta é a API (JANELA_FECHADA), pelo relógio dela,
  // que pode estar simulado (G9). O relógio do computador só serve no modo de demonstração com mocks.
  const closedByClock =
    CLIENT_DEMO && p
      ? now < Date.parse(p.subscriptionOpen) ||
        now > Date.parse(p.subscriptionClose)
      : false;
  const { mutate } = createQuote;
  const chosenProduct = p?.id ?? null;
  // Decisão 201: o capital muda já no ecrã; a cotação da API vai com um pequeno atraso (sem um pedido por cada passo).
  const [debouncedCapital, setDebouncedCapital] = useState<Kz | null>(null);
  useEffect(() => {
    const t = setTimeout(() => setDebouncedCapital(capital), 350);
    return () => clearTimeout(t);
  }, [capital]);
  // Decisão 198: produto que não se vende nesta estação, a API já o disse; não se pede cotação.
  const notSold = p?.sellable === false;
  useEffect(() => {
    if (farm && debouncedCapital && chosenProduct && !closedByClock && !notSold)
      mutate({ farmId: farm.id, capital: debouncedCapital, productId: chosenProduct });
  }, [farm?.id, debouncedCapital, chosenProduct, closedByClock, notSold, mutate]);

  // Última cotação da API para este produto: é dela que sai a pré-visualização enquanto a nova não chega.
  const [baseQuote, setBaseQuote] = useState<Quote | null>(null);
  useEffect(() => {
    if (createQuote.data?.breakdown) setBaseQuote(createQuote.data);
  }, [createQuote.data]);
  useEffect(() => setBaseQuote(null), [chosenProduct, farm?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const quote =
    createQuote.data && createQuote.data.capital === capital
      ? createQuote.data
      : null;
  // O que se mostra: a cotação exacta, ou a pré-visualização com a mesma fórmula a partir da última cotação.
  const shown = quote ?? baseQuote;
  const preview =
    shown?.breakdown && capital && p
      ? previewPremium(shown.breakdown, capital, p.subsidyPct, {
          capital: shown.capital,
          total: shown.premium.total,
        })
      : null;
  const premium = quote
    ? quote.premium
    : preview
      ? { total: preview.total, farmer: preview.farmer, sponsor: preview.sponsor }
      : null;
  const confirming = !quote && !!preview;
  // Os limites em mm da lavra: os da simulação (estação de referência) ou, sem ela, os do produto.
  const T = quote?.triggerMm || p?.triggerMm || 0;
  const E = quote?.exitMm || p?.exitMm || 0;

  if (
    p &&
    (closedByClock || errorCode(createQuote.error) === "JANELA_FECHADA")
  ) {
    return (
      <ClientPage title="Simular o seguro" back="/cliente">
        <ClosedState product={p} />
      </ClientPage>
    );
  }

  // R18: taxa acima do máximo, o produto não se vende nesta estação (decisão 196). Em vez de esqueletos sem fim,
  // explica-se ao agricultor e dá-se o caminho (outra época ou outra cultura).
  const blocked = notSold || errorCode(createQuote.error) === QUOTE_BLOCKED_CODE;
  const blockedText = blocked
    ? quoteBlockedText({
        crop: cropName(farm?.crop ?? "").toLowerCase(),
        station: farm?.referencePoint,
        hasOtherSeason: (p?.alternatives ?? []).some((a) => a.id !== p?.id && a.sellable !== false),
        reason: notSold ? p?.notSellableReason : null,
      })
    : null;

  // Decisão 200 (RN-04): a API diz se a adesão está aberta. Simula-se na mesma, mas avisa-se logo, não no fim.
  const subscription = quote?.subscription ?? p?.subscription;
  const subscriptionClosed = !blockedText && subscription?.open === false;

  const farmerPct = p ? 100 - p.subsidyPct : 0;
  // O histórico (contagens de épocas) vem da simulação; o produto só o traz quando a API o tiver.
  const history = quote?.history ?? p?.history ?? null;
  const examples =
    p && history ? historyExamples(history, seasonOf(p.windowStart)) : [];

  return (
    <ClientPage
      title="Simular o seguro"
      back="/lavra"
      extra={
        p?.demo ? <Badge tone="gray">Valores de demonstração</Badge> : null
      }
      footer={
        quote && subscriptionClosed ? (
          <Button className="w-full" disabled>
            Adesão fechada
          </Button>
        ) : quote ? (
          <Button asChild className="w-full">
            <Link href={`/adesao/${quote.id}`}>Continuar para aderir</Link>
          </Button>
        ) : blockedText ? (
          <Button asChild className="w-full">
            <Link href="/lavra">{blockedText.action}</Link>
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
            <strong>Lavra em {farm.municipio}</strong> ·{" "}
            {farmLabelOf(farm.areaHa)} ha · {cropName(farm.crop)}
            {farm.kycStatus ? (
              <span className={cn("block text-small font-semibold", farm.kycStatus === "VERIFICADA" ? "text-success" : farm.kycStatus === "RECUSADA" ? "text-error" : "text-warning")}>
                {KYC_LABEL[farm.kycStatus]} (simulado)
              </span>
            ) : null}
            {farm.referencePoint ? (
              <span className="block text-small text-text-2">
                Estação de referência: {farm.referencePoint}
              </span>
            ) : null}
          </div>
          <Link
            href="/lavra"
            className="flex min-h-12 items-center px-1 text-sm font-semibold"
          >
            Mudar
          </Link>
        </div>
      ) : null}

      {p?.alternatives && p.alternatives.length > 1 ? (
        <fieldset className="m-0 border-0 p-0">
          <legend className="mb-3 font-display text-section font-bold">
            Que época quer proteger?
          </legend>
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
                  <input
                    type="radio"
                    name="epoca"
                    value={a.id}
                    checked={on}
                    onChange={() => {
                      setProductId(a.id);
                    }}
                    className="sr-only"
                  />
                  <span className="font-semibold">{a.name}</span>
                  {a.windowLabel ? (
                    <span className="text-small text-text-2">
                      {a.windowLabel}
                    </span>
                  ) : null}
                  {a.sellable !== false && a.subscriptionOpen === false ? (
                    <span className="mt-1 flex items-center gap-1.5 text-small font-semibold text-text-2">
                      <CalendarX className="size-4" aria-hidden /> Adesão fechada agora
                    </span>
                  ) : null}
                  {a.sellable === false ? (
                    <span className="mt-1 flex items-center gap-1.5 text-small font-semibold text-text-2">
                      <Ban className="size-4" aria-hidden /> {NOT_SOLD_HERE}
                    </span>
                  ) : null}
                </label>
              );
            })}
          </div>
        </fieldset>
      ) : null}

      {subscriptionClosed && subscription ? (
        <Alert tone="warn" aria-live="polite">
          <div className="flex flex-col gap-1.5">
            <strong>Ainda não pode aderir</strong>
            <p>{subscription.message}</p>
            <p>Pode ver já quanto custa e quanto pode receber.</p>
          </div>
        </Alert>
      ) : null}

      {blockedText ? (
        <Alert tone="info" aria-live="polite">
          <div className="flex flex-col gap-1.5">
            {blockedText.title ? <strong>{blockedText.title}</strong> : null}
            <p className={blockedText.title ? undefined : "font-semibold"}>{blockedText.body}</p>
            <p>{blockedText.next}</p>
          </div>
        </Alert>
      ) : (
      <>
      {p ? (
        <CapitalSelector
          options={p.capitalOptions}
          value={capital}
          onChange={setCapital}
        />
      ) : (
        <div className="h-28 animate-pulse rounded-card bg-primary-tint" />
      )}

      <div aria-live="polite">
        <ErrorAlert error={createQuote.error} />
      </div>

      <section
        aria-label="Prémio"
        aria-busy={!premium}
        className="flex flex-col gap-3 rounded-card bg-surface-muted p-4"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="label-caps">O que paga</span>
          {confirming ? <span className="text-caption text-text-2">A confirmar…</span> : null}
        </div>
        {premium && p && capital ? (
          <>
            <div className="flex items-baseline gap-2 text-primary">
              <KzAmount value={premium.farmer} size="md" />
              <span className="text-sm text-text-2">uma vez</span>
            </div>
            <div
              aria-hidden
              className="flex h-2.5 overflow-hidden rounded-chip bg-primary-tint"
            >
              <span className="bg-primary" style={{ width: `${farmerPct}%` }} />
            </div>
            <div className="flex flex-wrap justify-between gap-2 text-sm">
              <span>
                <strong className="tabular">
                  {formatInt(premium.farmer)} Kz
                </strong>{" "}
                você ({formatNumber(farmerPct, 0)}%)
              </span>
              <span className="text-text-2">
                <strong className="text-text tabular">
                  {formatInt(premium.sponsor)} Kz
                </strong>{" "}
                patrocinador ({formatNumber(p.subsidyPct, 0)}%)
              </span>
            </div>
            <p className="text-small text-text-2 tabular">
              Prémio total {formatInt(premium.total)} Kz (
              {formatNumber((premium.total / capital) * 100, 1)}% do
              capital).
            </p>
            {preview ? (
              <a href="#como-se-faz-a-conta" className="text-sm font-semibold text-info underline">
                Ver como se faz a conta
              </a>
            ) : quote?.breakdown ? (
              <PremiumBreakdownBlock breakdown={quote.breakdown} capital={quote.capital} />
            ) : null}
          </>
        ) : (
          <div className="h-24 animate-pulse rounded-control bg-surface-muted" />
        )}
      </section>

      {quote?.explanation ? (
        <PlainExplanationBlock explanation={quote.explanation} />
      ) : null}

      {p && capital && T > 0 ? (
        <section
          aria-label="Quanto pode receber"
          className="flex flex-col gap-3 rounded-card bg-surface-muted p-4"
        >
          <div className="label-caps">Quanto pode receber</div>
          <p className="text-[15px] leading-normal">
            Conta a chuva de{" "}
            <strong>
              {dayMonthLong(p.windowStart)} a {dayMonthLong(p.windowEnd)}
            </strong>
            {quote?.referencePoint ? (
              <> na estação {quote.referencePoint}</>
            ) : null}
            .
            {quote?.normalMm ? (
              <>
                {" "}
                Num ano normal chovem{" "}
                <strong className="tabular">
                  {formatInt(Math.round(quote.normalMm))} mm
                </strong>
                .
              </>
            ) : null}
          </p>
          {shown && !preview ? (
            <PayoutTable
              rows={previewTable(shown.table, shown.capital, capital)}
              caption="Quanto recebe em cada caso"
              direction={p.direction}
            />
          ) : null}
        </section>
      ) : null}

      {preview && shown && p ? (
        <div id="como-se-faz-a-conta" className="scroll-mt-20">
          <FormulaCard
            preview={preview}
            table={shown.table}
            baseCapital={shown.capital}
            direction={p.direction}
            normalMm={shown.normalMm}
            station={shown.referencePoint}
            seriesYears={shown.breakdown?.seriesYears}
          />
        </div>
      ) : null}

      {p && history && history.totalYears > 0 ? (
        <section
          aria-label="Histórico"
          className="flex flex-col gap-3 rounded-card bg-surface-muted p-4"
        >
          <div className="label-caps">Nos anos passados</div>
          <p className="text-base leading-[1.45]">
            Em{" "}
            <strong>
              {history.paidYears} dos últimos {history.totalYears} anos
            </strong>{" "}
            este seguro teria pago.
          </p>
          {history.seasons.length ? (
            <HistoryGrid history={history} examples={examples} />
          ) : null}
          <p className="text-small text-text-2">
            {examples.length
              ? `Exemplos: ${examples.map((e) => `${e.season} (${mmValue(Math.round(e.rainMm))} mm)`).join(" e ")}. `
              : ""}
            {history.seasons.length
              ? `Chuva registada desde ${history.seasons[0].season.slice(0, 4)}`
              : `Contas feitas com a chuva de ${history.totalYears} épocas${quote?.referencePoint ? ` na estação ${quote.referencePoint}` : ""}`}{" "}
            ({p.primarySource}).
          </p>
        </section>
      ) : null}

      {p && T > 0 ? (
        <section
          aria-label="Como funciona"
          className="flex flex-col gap-2 rounded-card bg-surface-muted p-4"
        >
          <div className="label-caps">Como funciona</div>
          <p className="text-[15px] leading-normal">
            {explain(
              p.direction,
              p.crop || farm?.crop || "",
              monthName(p.windowStart),
              monthName(p.windowEnd),
              formatNumber(T, T % 1 ? 1 : 0),
            )}{" "}
            Não precisa de chamar ninguém: o pagamento chega ao seu telemóvel.
          </p>
        </section>
      ) : null}

      </>
      )}

      <Alert tone="warn" className="text-sm">
        <strong>Atenção:</strong> o seguro olha para a chuva da estação da zona, não para a sua lavra. A chuva na sua lavra pode ser diferente. Se isso acontecer, pode reclamar e o caso é analisado.
      </Alert>
      {quote ? (
        <p className="text-small text-text-2">
          Simulação válida 7 dias, até {formatDate(quote.validUntil)}.
        </p>
      ) : null}
    </ClientPage>
  );
}
