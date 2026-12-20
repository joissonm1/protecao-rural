"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Banknote, CalendarClock, CircleX, Hourglass, Info, Satellite, ShieldCheck, ShieldOff, TimerOff } from "lucide-react";
import type { PremiumPayment } from "@/types";
import { useAcceptQuote, useActiveProduct, useClientPolicy, usePayPremium, useQuote, useTerms } from "@/lib/api";
import { formatKz } from "@/lib/format";
import { useSession } from "@/stores/session";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button-custom";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { CLIENT_DEMO, ClientPage, ClosedState, ErrorAlert, ErrorDetails, StateScreen, apiError, digits, formatPhone, normalizePhone, useClientNow } from "../shared";

const ICONS: Record<string, typeof Info> = {
  "o-que-paga": Banknote,
  "como-medimos": Satellite,
  "quando-recebe": CalendarClock,
  "quando-nao-recebe": ShieldOff,
  "risco-de-base": Info,
};

/**
 * C4: condições em linguagem simples, "Aceito" obrigatório (RN-20), carteira Unitel Money e pagamento do prémio (RN-21).
 * A aceitação cria a apólice PENDENTE_PAGAMENTO; só fica activa depois do pagamento CONFIRMADO.
 */
export function AdesaoScreen({ quoteId }: { quoteId: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const farmer = useSession((s) => s.farmer);
  const quote = useQuote(quoteId);
  const terms = useTerms();
  const product = useActiveProduct(quote.data?.farmId);
  const accept = useAcceptQuote();
  const pay = usePayPremium();
  const [agreed, setAgreed] = useState(false);
  const [wallet, setWallet] = useState("");
  const [editWallet, setEditWallet] = useState(false);
  // Apólice já criada (pagamento falhado ou retomado): não volta a aceitar.
  const [policyId, setPolicyId] = useState<string | null>(params.get("apolice"));
  const [failed, setFailed] = useState<PremiumPayment | null>(null);
  const dupId = apiError(accept.error)?.code === "APOLICE_DUPLICADA" ? (apiError(accept.error)?.policyId ?? null) : null;
  const dup = useClientPolicy(dupId ?? undefined);

  useEffect(() => {
    if (farmer && !wallet) setWallet(farmer.phone);
  }, [farmer, wallet]);

  // Apólice duplicada ainda por pagar (desta lavra e campanha): retoma o pagamento.
  const resetAccept = accept.reset;
  useEffect(() => {
    if (dup.data?.status === "PENDENTE_PAGAMENTO") {
      setPolicyId(dup.data.id);
      resetAccept();
    }
  }, [dup.data, resetAccept]);

  const alreadyPaid = apiError(pay.error)?.code === "PREMIO_JA_PAGO";
  useEffect(() => {
    if (alreadyPaid && policyId) router.replace(`/apolices/${policyId}`);
  }, [alreadyPaid, policyId, router]);

  const now = useClientNow();
  const busy = accept.isPending || pay.isPending;

  const doPay = (id: string) =>
    pay.mutate(
      { policyId: id, method: "UNITEL_MONEY", walletPhone: digits(wallet) },
      {
        onSuccess: (r) => {
          if (r.status === "CONFIRMADO") router.push(`/adesao/${quoteId}/emitida?apolice=${encodeURIComponent(id)}`);
          else setFailed(r);
        },
      },
    );

  const submit = () => {
    if (!agreed || busy) return;
    setFailed(null);
    if (policyId) return doPay(policyId);
    if (!terms.data) return;
    accept.mutate(
      { quoteId, termsVersion: terms.data.version, basisRiskAccepted: agreed },
      {
        onSuccess: (policy) => {
          setPolicyId(policy.id);
          doPay(policy.id);
        },
      },
    );
  };

  const acceptCode = apiError(accept.error)?.code;
  const quoteCode = apiError(quote.error)?.code;

  if (failed) {
    return (
      <ClientPage title="Condições do seguro" back="/simular" aside={false}>
        <StateScreen
          icon={CircleX}
          tone="err"
          title="O pagamento não foi feito"
          actions={
            <>
              <Button className="w-full" onClick={() => setFailed(null)}>
                Tentar de novo
              </Button>
              <Button asChild variant="tertiary" className="w-full">
                <Link href={policyId ? `/apolices/${policyId}` : "/apolices"}>Pagar mais tarde</Link>
              </Button>
            </>
          }
        >
          <p>
            Não foi descontado nenhum dinheiro. Verifique o saldo do Unitel Money e tente de novo. A apólice só é emitida depois do
            pagamento.
          </p>
          {failed.failureReason ? (
            <details className="mt-3 text-small">
              <summary className="cursor-pointer font-semibold">Detalhes</summary>
              <p className="mt-1">{failed.failureReason}</p>
            </details>
          ) : null}
        </StateScreen>
      </ClientPage>
    );
  }

  // Com o backend real, a validade é decidida pela API (SIMULACAO_EXPIRADA), pelo relógio dela (pode estar simulado).
  const expiredByClock = CLIENT_DEMO && quote.data && !policyId && now > Date.parse(quote.data.validUntil);
  if (acceptCode === "SIMULACAO_EXPIRADA" || expiredByClock) {
    return <Expired />;
  }
  if ((acceptCode === "JANELA_FECHADA" || apiError(pay.error)?.code === "JANELA_FECHADA") && product.data) {
    return (
      <ClientPage title="Condições do seguro" back="/simular">
        <ClosedState product={product.data} />
      </ClientPage>
    );
  }
  if (acceptCode === "APOLICE_DUPLICADA" && dupId && dup.data && dup.data.status !== "PENDENTE_PAGAMENTO") {
    return (
      <ClientPage title="Condições do seguro" back="/simular">
        <StateScreen
          icon={ShieldCheck}
          tone="info"
          title="Esta lavra já está protegida"
          actions={
            <Button asChild className="w-full">
              <Link href={`/apolices/${dupId}`}>Ver a apólice</Link>
            </Button>
          }
        >
          <p>Já existe a apólice {dupId} para esta lavra nesta campanha.</p>
        </StateScreen>
      </ClientPage>
    );
  }
  if (alreadyPaid) return null;
  if (quoteCode === "SIMULACAO_DESCONHECIDA" || quote.error) {
    return (
      <ClientPage title="Condições do seguro" back="/simular" aside={false}>
        <StateScreen
          icon={TimerOff}
          tone="warn"
          title="Simulação não encontrada"
          actions={
            <Button asChild className="w-full">
              <Link href="/simular">Simular de novo</Link>
            </Button>
          }
        >
          <ErrorDetails error={quote.error} />
        </StateScreen>
      </ClientPage>
    );
  }

  const q = quote.data;
  const payError = pay.error && !["JANELA_FECHADA"].includes(apiError(pay.error)?.code ?? "") ? pay.error : null;
  const otherAcceptError = accept.error && !["APOLICE_DUPLICADA"].includes(acceptCode ?? "") ? accept.error : null;
  const walletErr = apiError(pay.error)?.code === "CARTEIRA_INVALIDA" ? apiError(pay.error)!.message : undefined;

  return (
    <ClientPage
      title="Condições do seguro"
      back="/simular"
      footer={
        <Button className="w-full" onClick={submit} disabled={!agreed || busy || !q || !terms.data} aria-describedby={!agreed ? "aceito-help" : undefined}>
          {busy ? "A pagar…" : q ? `Pagar ${formatKz(q.premium.farmer)} e aderir` : "Pagar e aderir"}
        </Button>
      }
    >
      <div className="flex items-center gap-2" aria-label="Passo 2 de 3">
        <span className="h-1 flex-1 rounded bg-primary" />
        <span className="h-1 flex-1 rounded bg-primary" />
        <span className="h-1 flex-1 rounded bg-border" />
        <span className="text-caption font-semibold text-text-2">2 de 3</span>
      </div>
      <h2 className="text-[22px] font-extrabold">Antes de aderir, leia com atenção</h2>
      {policyId ? (
        <Alert tone="info">
          A apólice {policyId} está criada e falta pagar o prémio.
        </Alert>
      ) : null}
      {terms.data ? (
        <ul className="flex flex-col gap-4">
          {terms.data.sections.map((s) => {
            const Icon = ICONS[s.id] ?? Info;
            return (
              <li key={s.id} className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-control bg-primary-tint text-primary">
                  <Icon className="size-5" strokeWidth={1.75} aria-hidden />
                </span>
                <div>
                  <h3 className="font-sans text-[15px] font-bold">{s.title}</h3>
                  <p className="mt-0.5 text-[15px] leading-[1.45] text-text-2">{s.body}</p>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="h-60 animate-pulse rounded-card bg-primary-tint" />
      )}
      {terms.data ? (
        <details className="text-sm">
          <summary className="flex min-h-12 cursor-pointer items-center font-semibold text-info">
            Ler as condições completas ({terms.data.version})
          </summary>
          <div className="flex flex-col gap-2 rounded-[24px] bg-surface-muted p-4 text-[15px] leading-normal">
            {terms.data.sections.map((s) => (
              <p key={s.id}>
                <strong>{s.title}.</strong> {s.body}
              </p>
            ))}
            <p>
              <strong>Risco de base.</strong> O seguro olha para a chuva da estação da zona, não para a sua lavra. A chuva na sua lavra
              pode ser diferente. Se isso acontecer, pode reclamar e o caso é analisado.
            </p>
            <p className="text-small text-text-2">
              A aceitação fica registada com a data e a versão {terms.data.version} deste texto.
            </p>
          </div>
        </details>
      ) : null}
      {q ? (
        <div className="flex flex-col gap-1.5 rounded-[24px] bg-surface-muted p-4">
          <div className="flex justify-between">
            <span className="text-text-2">Capital seguro</span>
            <strong className="tabular">{formatKz(q.capital)}</strong>
          </div>
          <div className="flex justify-between">
            <span className="text-text-2">Parte do patrocinador</span>
            <span className="tabular">{formatKz(q.premium.sponsor)}</span>
          </div>
          <div className="flex justify-between border-t border-border-subtle pt-2">
            <strong>Você paga agora</strong>
            <strong className="text-[18px] text-primary tabular">{formatKz(q.premium.farmer)}</strong>
          </div>
        </div>
      ) : null}
      <label className="flex cursor-pointer items-start gap-3 rounded-[24px] bg-surface-muted p-3.5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--focus)]">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
          className="mt-0.5 size-[22px] shrink-0 accent-primary"
          aria-describedby="aceito-help"
        />
        <span className="text-[15px] leading-[1.4]">Li e aceito as condições. Sei que o seguro paga pela chuva da estação da zona, não pelo que acontece na minha lavra.</span>
      </label>
      {!agreed ? (
        <p id="aceito-help" className="-mt-3 text-small text-text-2">
          Marque «Aceito» para poder pagar.
        </p>
      ) : null}
      <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
        <legend className="mb-1.5 text-sm font-semibold">Pagar com</legend>
        <label className="flex min-h-12 items-center gap-3 rounded-card border-2 border-primary bg-surface p-3.5">
          <input type="radio" name="pg" checked readOnly className="size-5 accent-primary" />
          <span className="flex-1 font-semibold tabular">Unitel Money · {formatPhone(digits(wallet))}</span>
          <Button variant="tertiary" size="sm" className="min-h-12" onClick={() => setEditWallet((v) => !v)} aria-expanded={editWallet}>
            Mudar
          </Button>
        </label>
        {editWallet || walletErr ? (
          <Field id="carteira" label="Número da carteira Unitel Money" help="9 algarismos, começa por 9." error={walletErr}>
            <Input inputMode="tel" className="tabular" value={wallet} onChange={(e) => setWallet(normalizePhone(e.target.value))} />
          </Field>
        ) : null}
      </fieldset>
      <div aria-live="assertive" className="flex flex-col gap-2">
        {otherAcceptError ? <ErrorAlert error={otherAcceptError} /> : null}
        {payError && !walletErr ? <ErrorAlert error={payError} /> : null}
        {busy ? (
          <p role="status" className="flex items-center gap-2 text-sm text-text-2">
            <Hourglass className="size-4" aria-hidden />A pagar…
          </p>
        ) : null}
      </div>
    </ClientPage>
  );
}

function Expired() {
  return (
    <ClientPage title="Condições do seguro" back="/simular">
      <StateScreen
        icon={TimerOff}
        tone="warn"
        title="Esta simulação expirou"
        actions={
          <Button asChild className="w-full">
            <Link href="/simular">Simular de novo</Link>
          </Button>
        }
      >
        <p>As simulações valem 7 dias. Faça uma nova: demora 1 minuto.</p>
      </StateScreen>
    </ClientPage>
  );
}
