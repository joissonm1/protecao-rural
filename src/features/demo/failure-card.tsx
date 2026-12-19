"use client";
import { useId, useState } from "react";
import Link from "next/link";
import { CircleX, TriangleAlert } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button-custom";
import { Card } from "@/components/ui/card";
import { useInjectFailure } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { FailureKind } from "@/types";

const KINDS: { value: FailureKind; title: string; description: string }[] = [
  { value: "FONTE_INDISPONIVEL", title: "Fonte indisponível", description: "CHIRPS não publica → contingência" },
  { value: "DIAS_EM_FALTA", title: "Dias em falta", description: "Cobertura abaixo de 90% → análise" },
  { value: "VALOR_INVALIDO", title: "Valor inválido", description: "−3 mm ou 350 mm/dia → excluído" },
  { value: "CONFLITO", title: "Conflito de fontes", description: "Uma activa, a outra não → Operador" },
];

/** G9 · Injectar falha de dados (demo 10). O caso criado aparece na fila do Operador (O1). */
export function FailureCard() {
  const name = useId();
  const [kind, setKind] = useState<FailureKind>("CONFLITO");
  const inject = useInjectFailure();

  return (
    <Card className="flex flex-[2_1_520px] flex-col gap-3.5 p-[22px]" aria-label="Injectar falha">
      <h2 className="flex items-center gap-2 text-section font-bold">
        <TriangleAlert className="size-5 text-warning" aria-hidden /> Injectar falha de dados · demo 10
      </h2>
      <fieldset className="m-0 grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-2.5 border-0 p-0">
        <legend className="sr-only">Tipo de falha</legend>
        {KINDS.map((k) => (
          <label
            key={k.value}
            className={cn(
              "flex cursor-pointer items-start gap-2.5 rounded-card bg-surface p-3.5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--focus)]",
              k.value === kind ? "border-2 border-primary" : "border border-border",
            )}
          >
            <input
              type="radio"
              name={name}
              value={k.value}
              checked={k.value === kind}
              onChange={() => setKind(k.value)}
              className="mt-0.5 size-[18px] accent-primary"
            />
            <span>
              <strong className="inline-flex items-center gap-1.5">
                {k.value === "FONTE_INDISPONIVEL" ? <CircleX className="size-4 text-warning" aria-hidden /> : null}
                {k.title}
              </strong>
              <br />
              <span className="text-small text-text-2">{k.description}</span>
            </span>
          </label>
        ))}
      </fieldset>
      <div>
        <Button variant="secondary" onClick={() => inject.mutate(kind)} disabled={inject.isPending}>
          Injectar e ver na fila do Operador
        </Button>
      </div>
      {inject.data ? (
        <Alert tone="ok">
          Caso <strong>{inject.data.caseId}</strong> criado na fila do Operador.{" "}
          <Link href="/operador" className="font-semibold underline">
            Abrir a fila
          </Link>
        </Alert>
      ) : null}
      {inject.isError ? <Alert tone="err">Não foi possível injectar a falha. Tente de novo.</Alert> : null}
    </Card>
  );
}
