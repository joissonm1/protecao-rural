"use client";
import Link from "next/link";
import { Bell, ChevronRight, FileQuestion } from "lucide-react";
import { useClientPolicy, usePolicyExplanation } from "@/lib/api";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button-custom";
import {
  ClientPage,
  ErrorAlert,
  PlainExplanationBlock,
  PolicyCard,
  RainSummary,
  StateScreen,
  apiError,
} from "../shared";
import { ProcessTimeline } from "./process-timeline";
import { OfficialPdfButton } from "@/components/domain/official-pdf-button";

/** C5: cartão da apólice, duas camadas da API (RN-89), chuva da zona, linha temporal e PDF. */
export function ApoliceScreen({ id }: { id: string }) {
  const policy = useClientPolicy(id);
  const p = policy.data;
  const explanation = usePolicyExplanation(p ? id : undefined).data;
  const bell = (
    <Link
      href="/notificacoes"
      aria-label="Avisos"
      className="flex size-12 items-center justify-center rounded-control text-primary hover:bg-primary-tint md:hidden"
    >
      <Bell className="size-6" aria-hidden />
    </Link>
  );
  if (apiError(policy.error)?.status === 404) {
    return (
      <ClientPage title="A minha apólice" aside={false}>
        <StateScreen
          icon={FileQuestion}
          tone="gray"
          title="Apólice não encontrada"
          actions={
            <Button asChild className="w-full">
              <Link href="/apolices">Ver as minhas apólices</Link>
            </Button>
          }
        />
      </ClientPage>
    );
  }
  return (
    <ClientPage title="A minha apólice" extra={bell} aside={false}>
      <ErrorAlert error={policy.error} />
      {p ? (
        <>
          <PolicyCard policy={p} />
          {explanation ? (
            <PlainExplanationBlock
              explanation={explanation}
              title="O que este seguro cobre"
            />
          ) : null}
          {p.status === "PENDENTE_PAGAMENTO" ? (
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
            <Link
              href={`/chuva/${p.id}`}
              className="flex flex-col gap-2.5 rounded-[20px] bg-surface-muted p-4 text-text no-underline hover:border-primary hover:text-text"
            >
              <span className="flex items-center justify-between">
                <span className="label-caps">Chuva na sua zona</span>
                <ChevronRight className="size-5 text-primary" aria-hidden />
              </span>
              <RainSummary policy={p} />
            </Link>
          )}
          <ProcessTimeline policy={p} />
          <OfficialPdfButton policyId={p.id} className="w-full" />
        </>
      ) : (
        <div className="h-72 animate-pulse rounded-2xl bg-primary-tint" />
      )}
    </ClientPage>
  );
}
