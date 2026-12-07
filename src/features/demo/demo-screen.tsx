"use client";
import { PageHeader } from "@/components/shared";
import { Alert } from "@/components/ui/alert";
import { ClockCard } from "./clock-card";
import { FailureCard } from "./failure-card";
import { ProductCard } from "./product-card";
import { ReplayCard } from "./replay-card";
import { ResetCard } from "./reset-card";
import { SmsCard } from "./sms-card";

/** G9 Modo demonstração: relógio, repetição de época, SMS enviados, falhas injectadas e reposição. Só com DEMO_MODE. */
export function DemoScreen() {
  return (
    <>
      <PageHeader title="Modo demonstração" />
      <Alert tone="warn">
        Tudo neste ecrã é <strong>SIMULADO</strong>. Os dados de repetição ficam marcados e nunca se misturam com dados reais no backtest
        (RN-37).
      </Alert>
      <div className="flex flex-wrap items-stretch gap-4">
        <ClockCard />
        <ReplayCard />
      </div>
      <div className="flex flex-wrap gap-4">
        <SmsCard />
      </div>
      <div className="flex flex-wrap gap-4">
        <FailureCard />
        <ResetCard />
      </div>
      <div className="flex flex-wrap gap-4">
        <ProductCard />
      </div>
    </>
  );
}
