"use client";
import {
  CircleCheck,
  CircleX,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { TBody, TD, TH, THead, TR, Table } from "@/components/ui/table";
import { useQuadrants } from "@/lib/api";
import { formatMm } from "@/lib/format";
import type { Quadrant, QuadrantsReport } from "@/types";

const CELL: Record<
  Quadrant,
  { label: string; tone: NonNullable<BadgeProps["tone"]>; icon: LucideIcon }
> = {
  PAGA_COM_PERDA: { label: "Acerto", tone: "ok", icon: CircleCheck },
  PAGA_SEM_PERDA: {
    label: "Pagou sem perda (falso positivo)",
    tone: "warn",
    icon: TriangleAlert,
  },
  NAO_PAGA_COM_PERDA: {
    label: "Perdeu e não recebeu (falso negativo)",
    tone: "err",
    icon: CircleX,
  },
  NAO_PAGA_SEM_PERDA: { label: "Acerto", tone: "ok", icon: CircleCheck },
};

const pct = (n: number, total: number) =>
  total > 0 ? Math.round((n / total) * 100) : 0;

function Cell({ q, r }: { q: Quadrant; r: QuadrantsReport }) {
  const c = CELL[q];
  const Icon = c.icon;
  const total = r.seasons.length;
  return (
    <div className="flex flex-col gap-1.5 rounded-card border border-border p-3.5">
      <span className="tabular font-display text-[28px] leading-none font-bold">
        {r.counts[q]}
      </span>
      <Badge tone={c.tone} className="self-start">
        <Icon aria-hidden /> {c.label}
      </Badge>
      <span className="text-small text-text-2">
        {pct(r.counts[q], total)}% das épocas
      </span>
    </div>
  );
}

/**
 * G5 · os quatro quadrantes (paga ou não × houve perda ou não) no histórico do produto (demo 6).
 * Em linguagem simples: o que mais custa ao cliente é o falso negativo (risco de base).
 */
export function QuadrantsCard() {
  const q = useQuadrants();
  if (q.isError)
    return (
      <Alert tone="err">
        Não foi possível carregar os quatro quadrantes.{" "}
        <button
          type="button"
          className="cursor-pointer font-semibold underline"
          onClick={() => q.refetch()}
        >
          Tentar de novo
        </button>
      </Alert>
    );
  if (q.isPending)
    return (
      <Card className="p-5 text-sm text-text-2" aria-busy>
        A carregar os quatro quadrantes…
      </Card>
    );

  const r = q.data;
  // Total das quatro contagens da API (a lista por época pode vir vazia).
  const total = Object.values(r.counts).reduce((a, n) => a + n, 0);
  const agree = r.counts.PAGA_COM_PERDA + r.counts.NAO_PAGA_SEM_PERDA;
  const mismatches = r.seasons.filter(
    (s) =>
      s.quadrant === "PAGA_SEM_PERDA" || s.quadrant === "NAO_PAGA_COM_PERDA",
  );

  return (
    <Card
      className="flex flex-col gap-3.5 p-[22px]"
      aria-label="Os quatro quadrantes"
    >
      <div>
        <h2 className="text-section font-bold">Os quatro quadrantes</h2>
        <p className="text-small text-text-2">
          Histórico de {total} épocas
          {r.pixelName !== "n/d" ? ` em ${r.pixelName}` : ""}
          {r.lossThresholdPct
            ? ` · há perda quando o NDVI fica ${Math.abs(r.lossThresholdPct)}% ou mais abaixo do normal`
            : " · perda medida pelo NDVI do GGPEN"}
        </p>
      </div>
      <p className="text-sm leading-normal">
        Em{" "}
        <strong>
          {agree} de {total}
        </strong>{" "}
        épocas ({pct(agree, total)}%) o seguro e a perda estiveram de acordo. O
        que mais custa ao cliente são as{" "}
        <strong>{r.counts.NAO_PAGA_COM_PERDA}</strong> épocas em que perdeu e
        não recebeu (risco de base).
      </p>

      <div
        className="grid grid-cols-[auto_1fr_1fr] items-stretch gap-2.5"
        role="table"
        aria-label="Paga ou não, com perda ou não"
      >
        <span />
        <span
          className="text-small font-semibold text-text-2"
          role="columnheader"
        >
          Houve perda
        </span>
        <span
          className="text-small font-semibold text-text-2"
          role="columnheader"
        >
          Não houve perda
        </span>
        <span
          className="self-center text-small font-semibold text-text-2"
          role="rowheader"
        >
          Paga
        </span>
        <Cell q="PAGA_COM_PERDA" r={r} />
        <Cell q="PAGA_SEM_PERDA" r={r} />
        <span
          className="self-center text-small font-semibold text-text-2"
          role="rowheader"
        >
          Não paga
        </span>
        <Cell q="NAO_PAGA_COM_PERDA" r={r} />
        <Cell q="NAO_PAGA_SEM_PERDA" r={r} />
      </div>

      {mismatches.length ? (
        <details className="rounded-card border border-border p-3">
          <summary className="cursor-pointer text-sm font-semibold">
            Ver épocas em que o seguro e a perda não coincidem (
            {mismatches.length})
          </summary>
          <Table className="tabular mt-2">
            <THead>
              <TR>
                <TH>Época</TH>
                <TH>Chuva</TH>
                <TH>NDVI face ao normal</TH>
                <TH>O que aconteceu</TH>
              </TR>
            </THead>
            <TBody>
              {mismatches.map((s) => {
                const c = CELL[s.quadrant];
                return (
                  <TR key={s.season}>
                    <TD>{s.season}</TD>
                    <TD>{formatMm(s.rainMm)}</TD>
                    <TD>{s.ndviAnomalyPct}%</TD>
                    <TD>
                      <Badge tone={c.tone}>
                        <c.icon aria-hidden /> {c.label}
                      </Badge>
                    </TD>
                  </TR>
                );
              })}
            </TBody>
          </Table>
        </details>
      ) : null}
      <p className="text-caption text-text-2">{r.note}</p>
    </Card>
  );
}
