"use client";
import { CircleAlert, CircleCheck, Sparkles } from "lucide-react";
import { RuleTag } from "@/components/shared";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useIndicators, useSecondOpinion } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { SecondOpinionFlag } from "@/types";

const LEVEL: Record<SecondOpinionFlag["uncertainty"]["level"], { label: string; tone: NonNullable<BadgeProps["tone"]> }> = {
  BAIXA: { label: "baixa", tone: "ok" },
  MEDIA: { label: "média", tone: "warn" },
  ALTA: { label: "alta", tone: "err" },
};

/**
 * "Segunda opinião" (RN-85), no G5 e no O2: o que a IA de apoio sinalizou, com os indicadores que contribuíram
 * e a incerteza. Só sinaliza: nunca altera o valor. Sem sinalização, não mostra nada.
 */
export function SecondOpinionPanel({ claimId, policyId, className }: { claimId: string; policyId: string; className?: string }) {
  const flags = useSecondOpinion(claimId);
  const indicators = useIndicators(policyId);
  const flag = flags.data?.[0];
  if (!flag) return null;

  const list = indicators.data ?? [];
  const inStress = list.filter((i) => i.stress).length;
  const level = LEVEL[flag.uncertainty.level];

  return (
    <Card className={cn("flex flex-col gap-3 p-[18px]", className)} aria-label="Segunda opinião">
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex items-center gap-2 font-bold">
          <Sparkles className="size-[18px] text-primary" aria-hidden /> Segunda opinião
        </span>
        <RuleTag rule={flag.rule} />
        <Badge tone="neu">Só sinaliza · não altera o valor</Badge>
      </div>
      <p className="text-sm leading-normal">{flag.suggestion}</p>

      <div className="flex flex-col gap-1.5">
        <h3 className="text-sm font-bold">
          Indicadores em stress: {inStress} de {flag.n}
          <span className="font-normal text-text-2"> · a regra abre o caso com pelo menos {flag.k}</span>
        </h3>
        {indicators.isPending ? <p className="text-small text-text-2">A carregar os indicadores…</p> : null}
        <ul className="tabular m-0 flex list-none flex-col gap-1.5 p-0 text-sm">
          {list.map((i) => (
            <li key={i.key} className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="min-w-[150px] font-semibold">{i.label}</span>
              <span>{i.value}</span>
              <span className="text-text-2">normal: {i.normal}</span>
              {i.stress ? (
                <Badge tone="warn">
                  <CircleAlert aria-hidden /> Em stress
                </Badge>
              ) : (
                <Badge tone="ok">
                  <CircleCheck aria-hidden /> Normal
                </Badge>
              )}
              {flag.contributing.includes(i.key) ? <span className="text-small text-text-2">contribuiu</span> : null}
            </li>
          ))}
        </ul>
      </div>

      <p className="flex flex-wrap items-center gap-2 text-sm">
        Incerteza <Badge tone={level.tone}>{level.label}</Badge>
        <span className="text-text-2">{flag.uncertainty.text}</span>
      </p>
      <p className="text-small text-text-2">
        Decide o motor, dentro das regras, ou o Operador, com evidência (RN-81). A auditoria regista que esta sinalização esteve presente.
      </p>
    </Card>
  );
}
