"use client";
import { RotateCcw } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useResetDemo } from "@/lib/api";
import { policyId } from "@/mocks/constants";

/** G9 · Repor a demonstração: volta ao seed inicial (relógio, repetição e casos injectados). */
export function ResetCard() {
  const reset = useResetDemo();
  return (
    <Card className="flex flex-[1_1_300px] flex-col gap-3 p-[22px]" aria-label="Repor">
      <h2 className="flex items-center gap-2 text-section font-bold">
        <RotateCcw className="size-5 text-primary" aria-hidden /> Repor a demonstração
      </h2>
      <p className="text-sm leading-normal text-text-2">
        Volta ao seed inicial: cliente Ndapandula, apólice {policyId(123)}, sem sinistros. A auditoria regista a reposição.
      </p>
      <div>
        <Button variant="secondary" onClick={() => reset.mutate()} disabled={reset.isPending}>
          Repor seed
        </Button>
      </div>
      {reset.isSuccess ? <Alert tone="ok">Demonstração reposta.</Alert> : null}
      {reset.isError ? <Alert tone="err">Não foi possível repor. Tente de novo.</Alert> : null}
    </Card>
  );
}
