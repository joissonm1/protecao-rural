"use client";
import { CircleAlert, CircleCheck, Hourglass, Sprout } from "lucide-react";
import { RuleTag } from "@/components/shared";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { TBody, TD, TH, THead, TR, Table } from "@/components/ui/table";
import { useFarmProfile } from "@/lib/api";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { FarmProfile, LandUse } from "@/types";

const RISK: Record<FarmProfile["riskLevel"], { label: string; tone: NonNullable<BadgeProps["tone"]> }> = {
  BAIXO: { label: "Risco baixo", tone: "ok" },
  MEDIO: { label: "Risco médio", tone: "warn" },
  ALTO: { label: "Risco alto", tone: "err" },
};

const LAND: Record<LandUse["status"], { label: string; tone: NonNullable<BadgeProps["tone"]>; icon: typeof CircleCheck }> = {
  COERENTE: { label: "Coerente com o declarado", tone: "ok", icon: CircleCheck },
  DIVERGE: { label: "Diverge do declarado", tone: "warn", icon: CircleAlert },
  SEM_DADOS: { label: "Sem dados", tone: "gray", icon: Hourglass },
};

/**
 * Perfil de risco do campo (RN-94), no G4 e no O2: risco, área e cultura estimadas pelo GGPEN contra o declarado
 * (RN-03, RN-06) e, na página, o NDVI de cada época. É evidência, nunca gatilho.
 * `compact` (painel lateral, O2): sem a tabela de épocas. Em caso de erro não mostra nada: o resto do ecrã não depende dele.
 */
export function FarmProfileCard({ policyId, compact = false, className }: { policyId: string; compact?: boolean; className?: string }) {
  const { data: p, isPending, isError } = useFarmProfile(policyId);
  if (isError) return null;
  if (isPending)
    return (
      <Card className={cn("p-[18px] text-sm text-text-2", className)} aria-busy>
        A carregar o perfil do campo…
      </Card>
    );

  const risk = RISK[p.riskLevel];
  const land = LAND[p.landUse.status];
  const LandIcon = land.icon;
  const u = p.landUse;

  return (
    <Card className={cn("flex flex-col gap-3 p-[18px]", className)} aria-label="Perfil de risco do campo">
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex items-center gap-2 font-bold">
          <Sprout className="size-[18px] text-secondary" aria-hidden /> Perfil do campo
        </span>
        <RuleTag rule="RN-94" />
        <Badge tone={risk.tone}>{risk.label}</Badge>
      </div>
      <p className="text-sm leading-normal">{p.summary}</p>

      <div className="flex flex-col gap-1.5 text-sm">
        <span className="flex flex-wrap items-center gap-2">
          <strong>Área e cultura (GGPEN)</strong>
          <Badge tone={land.tone}>
            <LandIcon aria-hidden /> {land.label}
          </Badge>
          <RuleTag rule={u.status === "DIVERGE" ? "RN-06" : "RN-03"} />
        </span>
        <span className="tabular text-text-2">
          Declarado: {formatNumber(u.declaredAreaHa)} ha · {u.declaredCrop}
          {u.estimatedAreaHa != null ? ` · estimado: ${formatNumber(u.estimatedAreaHa)} ha · ${u.estimatedCrop}` : ""}
        </span>
        <span className="text-small text-text-2">{u.note}</span>
      </div>

      {!compact ? (
        <Table className="tabular" aria-label="NDVI por época">
          <THead>
            <TR>
              <TH>Época</TH>
              <TH>Pico do NDVI face ao normal</TH>
            </TR>
          </THead>
          <TBody>
            {p.vegetation.map((v) => (
              <TR key={v.season}>
                <TD>{v.season}</TD>
                <TD>
                  {v.ndviPeakAnomalyPct > 0 ? "+" : ""}
                  {v.ndviPeakAnomalyPct}%
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      ) : null}
      <p className="text-caption text-text-2">
        Evidência, não decide pagamentos. Dados fictícios de demonstração; o acesso aos dados do GGPEN está por confirmar.
      </p>
    </Card>
  );
}
