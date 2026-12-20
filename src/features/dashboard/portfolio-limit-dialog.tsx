"use client";
import { useState } from "react";
import type * as React from "react";
import {
  DecisionOptions,
  DECISION_OPTIONS,
  decisionSubmitLabel,
} from "@/components/domain/decision-options";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button-custom";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ApiRequestError, useDecide } from "@/lib/api";
import type { DashboardAlert, DecisionKind } from "@/types";

const MIN_JUSTIFICATION = 20; // RN-81

// No limite de carteira não há escolha de fonte: aprovar confirma o pagamento do lote.
const OPTIONS = DECISION_OPTIONS.map((o) =>
  o.value === "APROVAR"
    ? { ...o, description: "Confirmar o pagamento do lote" }
    : o,
);

/** Decisão 4: confirmação do limite de carteira (RN-54) num modal a partir do alerta do G2. */
export function PortfolioLimitDialog({
  alert,
  caseId,
  children,
}: {
  alert: DashboardAlert;
  caseId: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [decision, setDecision] = useState<DecisionKind>("APROVAR");
  const [waitUntil, setWaitUntil] = useState("");
  const [justification, setJustification] = useState("");
  const [tried, setTried] = useState(false);
  const decide = useDecide(caseId);

  const shortJust = justification.trim().length < MIN_JUSTIFICATION;
  const missingDate = decision === "AGUARDAR" && !waitUntil;

  const reset = () => {
    setDecision("APROVAR");
    setWaitUntil("");
    setJustification("");
    setTried(false);
    decide.reset();
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (shortJust || missingDate) return;
    decide.mutate(
      {
        decision,
        justification: justification.trim(),
        waitUntil: decision === "AGUARDAR" ? waitUntil : undefined,
      },
      { onSuccess: () => setOpen(false) },
    );
  };

  const apiError =
    decide.error instanceof ApiRequestError
      ? decide.error.body.message
      : decide.error
        ? "Erro ao registar a decisão."
        : null;

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) reset();
      }}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogTitle>Limite de carteira · {alert.rule}</DialogTitle>
        <DialogDescription>
          {alert.title}. {alert.detail}. O sistema não paga sozinho acima do
          limite: a decisão é do Gestor.
        </DialogDescription>

        <form onSubmit={submit} className="flex flex-col gap-4">
          <DecisionOptions
            value={decision}
            onChange={setDecision}
            options={OPTIONS}
          />

          {decision === "AGUARDAR" ? (
            <Field
              id="rn54-wait"
              label="Aguardar até"
              error={tried && missingDate ? "Escolha uma data." : undefined}
            >
              <Input
                type="date"
                value={waitUntil}
                onChange={(e) => setWaitUntil(e.target.value)}
              />
            </Field>
          ) : null}

          <Field
            id="rn54-just"
            label="Justificação (obrigatória)"
            help="Escreva pelo menos 20 caracteres a explicar a decisão (RN-81). Fica registado na auditoria com o seu nome."
            error={
              tried && shortJust
                ? "Escreva pelo menos 20 caracteres a explicar a decisão (RN-81)."
                : undefined
            }
          >
            <Textarea
              value={justification}
              onChange={(e) => setJustification(e.target.value)}
            />
          </Field>

          {apiError ? <Alert tone="err">{apiError}</Alert> : null}

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="secondary" size="sm">
                Cancelar
              </Button>
            </DialogClose>
            <Button
              type="submit"
              size="sm"
              variant={decision === "RECUSAR" ? "danger" : "primary"}
              disabled={decide.isPending}
            >
              {decide.isPending ? "A registar…" : decisionSubmitLabel(decision)}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
