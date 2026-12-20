"use client";
import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import milhoImg from "../../../../public/landing/milho-campo.jpg";
import { useRouter } from "next/navigation";
import {
  useActiveProduct,
  useClientOutlook,
  useFarms,
  usePolicyClaims,
  useRainIndex,
} from "@/lib/api";
import { RainOutlookCard } from "@/components/domain/rain-outlook";
import { formatKz, formatNumber } from "@/lib/format";
import { isStepTable, stepRowIndex } from "@/lib/payout-steps";
import {
  advanceText,
  cropProtected,
  explainLimit,
  noPay,
  notCovered,
  payWhen,
  protectHeadline,
  resultNone,
  resultRain,
} from "@/lib/copy/direction";
import { useSession } from "@/stores/session";
import type { ClientPolicy } from "@/types";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button-custom";
import {
  ErrorAlert,
  PayoutTable,
  PolicyAside,
  RainSummary,
  dayMonthLong,
  firstName,
  greeting,
  monthName,
  payoutRows,
  rowFor,
  useMainPolicy,
} from "../shared";

/** Decisão ou "ainda não há decisão": "vai receber" só depois de a API decidir (fim da janela ou adiantamento, RN-95). */
/** Previsão até ao fim da época (RN-85, decisão 175): só aparece quando a API a tem para a estação da lavra. */
function Forecast({ policyId }: { policyId: string }) {
  const q = useClientOutlook(policyId);
  if (!q.data) return null;
  return (
    <RainOutlookCard
      o={q.data}
      audience="cliente"
      className="rounded-[24px] bg-surface-muted p-5 md:p-6"
    />
  );
}

function Outcome({ policy }: { policy: ClientPolicy }) {
  const idx = useRainIndex(policy.id);
  const claims = usePolicyClaims(policy.id);
  const c = claims.data?.[0];
  if (!idx.data) return null;
  const d = policy.direction;
  if (c && c.phase === "ADVANCE" && c.rainMm !== null && c.amount) {
    return (
      <Alert tone="ok">
        {advanceText(d, Math.round(c.rainMm), policy.triggerMm)} Vai receber{" "}
        {formatKz(c.amount)}.{" "}
        <Link href="/notificacoes" className="font-semibold">
          Ver os avisos
        </Link>
      </Alert>
    );
  }
  if (idx.data.phase === "AVALIADA" && c && c.rainMm !== null) {
    return c.amount ? (
      <Alert tone="ok">
        {resultRain(d, Math.round(c.rainMm))}. Vai receber {formatKz(c.amount)}.{" "}
        <Link href="/notificacoes" className="font-semibold">
          Ver os avisos
        </Link>
      </Alert>
    ) : (
      <Alert tone="info">{resultNone(d, Math.round(c.rainMm))}</Alert>
    );
  }
  return (
    <Alert tone="info">
      Ainda não há decisão: o resultado sai depois de{" "}
      {dayMonthLong(policy.windowEnd)}. Se no fim {payWhen(d, policy.triggerMm)}
      , recebe dinheiro.
    </Alert>
  );
}

/** Início do cliente (C-Web-Desktop): saudação, chuva, "Quanto pode receber", apólice ao lado e "Quando não recebe". */
export function InicioScreen() {
  const router = useRouter();
  const farmer = useSession((s) => s.farmer);
  const farms = useFarms();
  const product = useActiveProduct();
  const { policy, isLoading, error } = useMainPolicy();

  useEffect(() => {
    if (farms.data && farms.data.length === 0) router.replace("/lavra");
  }, [farms.data, router]);

  const hello = `${greeting()}, ${farmer ? firstName(farmer.name) : ""}`;

  if (!isLoading && !policy) {
    return (
      <div className="mx-auto flex w-full max-w-[560px] flex-col gap-5 px-4 pt-8 pb-28 md:px-6">
        <p className="text-text-2">{hello}</p>
        <h1 className="text-[28px] leading-tight font-extrabold md:text-[32px]">
          {product.data
            ? protectHeadline(product.data.direction, product.data.crop)
            : "Proteja a sua lavra"}
        </h1>
        {product.data ? (
          <p className="text-base leading-normal">
            {explainLimit(
              product.data.direction,
              product.data.crop,
              monthName(product.data.windowStart),
              monthName(product.data.windowEnd),
              `${product.data.triggerMm} mm`,
              product.data.pctTiers?.length && !product.data.triggerMm
                ? product.data.pctTiers[0].limitPct
                : undefined,
            )}{" "}
            Não precisa de chamar ninguém: o pagamento chega ao seu telemóvel.
          </p>
        ) : null}
        <ErrorAlert error={error} />
        <Button asChild className="w-full">
          <Link href="/simular">Simular o seguro</Link>
        </Button>
      </div>
    );
  }

  const rows = policy ? payoutRows(policy.capital, policy) : [];
  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-wrap gap-6 px-4 pt-6 pb-28 md:px-6 md:pt-8 md:pb-12">
      <div className="flex min-w-0 flex-[2_1_560px] flex-col gap-5">
        {/* Cabeçalho com fotografia, como na app (decisão 149): véu verde de cor única para o texto ter contraste. */}
        <div className="relative isolate flex min-h-[200px] flex-col justify-end overflow-hidden rounded-[24px] bg-primary-deep p-6 md:min-h-[230px] md:p-7">
          <Image
            src={milhoImg}
            alt=""
            fill
            priority
            placeholder="blur"
            sizes="(min-width: 768px) 760px, 100vw"
            className="-z-20 object-cover object-[center_35%]"
          />
          <span
            aria-hidden
            className="absolute inset-0 -z-10 bg-primary-deep/60"
          />
          <p className="font-semibold text-text-on-dark">{hello}</p>
          <h1 className="mt-1 text-[26px] leading-tight font-extrabold text-white md:text-[30px]">
            {policy?.status === "PENDENTE_PAGAMENTO"
              ? "Falta pagar o prémio"
              : policy
                ? cropProtected(policy.crop)
                : "A sua lavra está protegida"}
          </h1>
        </div>
        <ErrorAlert error={error} />
        {policy && policy.status === "ACTIVA" ? (
          <>
            <section
              aria-label="Chuva na sua zona"
              className="flex flex-col gap-4 rounded-[24px] bg-surface-muted p-5 md:p-6"
            >
              <RainSummary policy={policy} large />
              <Outcome policy={policy} />
            </section>
            <Forecast policyId={policy.id} />
          </>
        ) : policy ? (
          <Alert tone="warn">
            <p>A apólice só é emitida depois do pagamento.</p>
            <Link
              href="/simular"
              className="mt-2 inline-flex min-h-12 items-center font-semibold"
            >
              Pagar o prémio
            </Link>
          </Alert>
        ) : (
          <div className="h-48 animate-pulse rounded-card bg-primary-tint" />
        )}
        {rows.length ? (
          <section
            aria-label="Se a época acabasse assim"
            className="flex flex-col gap-3 rounded-[24px] bg-surface-muted p-5 md:p-6"
          >
            <h2 className="text-[20px] font-bold">Quanto pode receber</h2>
            <PayoutTableWithRain policy={policy!} rows={rows} />
          </section>
        ) : null}
      </div>
      <aside className="flex flex-[1_1_320px] flex-col gap-4">
        {policy ? <PolicyAside policy={policy} /> : null}
        {policy ? (
          <section className="flex flex-col gap-2.5 rounded-[24px] bg-surface-muted p-5">
            <h2 className="text-base font-bold">Quando não recebe</h2>
            <p className="text-sm leading-normal text-text-2">
              {noPay(
                policy.direction,
                formatNumber(policy.triggerMm, policy.triggerMm % 1 ? 1 : 0),
              )}{" "}
              {notCovered(policy.direction)} O seguro conta a chuva da estação da zona, não
              a da lavra.
            </p>
            <Link
              href={`/reclamacao?apolice=${encodeURIComponent(policy.id)}`}
              className="inline-flex min-h-12 items-center text-sm font-semibold"
            >
              Perdi a colheita e não recebi
            </Link>
          </section>
        ) : null}
      </aside>
    </div>
  );
}

/**
 * Tabela "Se no fim chover → Recebe". Só destaca uma linha depois da avaliação (fase AVALIADA): durante a época
 * destacar a linha da chuva acumulada leria como promessa de pagamento (skill §4, "nunca dizer vai receber").
 */
function PayoutTableWithRain({
  policy,
  rows,
}: {
  policy: ClientPolicy;
  rows: ReturnType<typeof payoutRows>;
}) {
  const idx = useRainIndex(policy.id);
  const at =
    idx.data?.phase === "AVALIADA"
      ? isStepTable(rows)
        ? stepRowIndex(
            rows,
            idx.data.accumulatedMm,
            policy.direction === "EXCESSO",
          )
        : rowFor(rows, idx.data.accumulatedMm)
      : undefined;
  return (
    <PayoutTable rows={rows} highlight={at} rainHeader="Se no fim chover" />
  );
}
