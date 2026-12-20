"use client";
import { useState } from "react";
import {
  CircleCheck,
  CircleX,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/input";
import { TBody, TD, TH, THead, TR, Table } from "@/components/ui/table";
import { useQuadrants } from "@/lib/api";
import { formatMm, formatNumber } from "@/lib/format";
import type { Quadrant, QuadrantPair } from "@/types";

/**
 * Decisão 197: os quadrantes medem o risco de base com a estação vizinha como aproximação da chuva na lavra.
 * «A vizinha pagaria» faz as vezes de «houve perda»: é um indício, não uma perda medida.
 */
const CELL: Record<
  Quadrant,
  { label: string; tone: NonNullable<BadgeProps["tone"]>; icon: LucideIcon }
> = {
  PAGA_COM_PERDA: { label: "Acerto", tone: "ok", icon: CircleCheck },
  PAGA_SEM_PERDA: {
    label: "Pagou e a vizinha não pagaria",
    tone: "warn",
    icon: TriangleAlert,
  },
  NAO_PAGA_COM_PERDA: {
    label: "Não pagou e a vizinha pagaria",
    tone: "err",
    icon: CircleX,
  },
  NAO_PAGA_SEM_PERDA: { label: "Acerto", tone: "ok", icon: CircleCheck },
};

const pct = (n: number, total: number) =>
  total > 0 ? Math.round((n / total) * 100) : 0;
const paid = (v: number) => (v > 0 ? `${formatNumber(v)}%` : "não paga");

function Cell({ q, pair }: { q: Quadrant; pair: QuadrantPair }) {
  const c = CELL[q];
  const Icon = c.icon;
  return (
    <div className="flex flex-col gap-1.5 rounded-card border border-border p-3.5">
      <span className="tabular font-display text-[28px] leading-none font-bold">
        {pair.counts[q]}
      </span>
      <Badge tone={c.tone} className="self-start">
        <Icon aria-hidden /> {c.label}
      </Badge>
      <span className="text-small text-text-2">
        {pct(pair.counts[q], pair.total)}% das épocas
      </span>
    </div>
  );
}

/**
 * G5 e G7 · os quatro quadrantes do risco de base (demo 6, RN-88), por par de estações e cultura.
 * O que mais custa ao agricultor é «não pagou e a vizinha pagaria»: esses casos vão ao Operador.
 */
export function QuadrantsCard() {
  const q = useQuadrants();
  const [pairId, setPairId] = useState<string | null>(null);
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
  const pairs = r.pairs ?? [];
  if (r.status === "PENDENTE" || !pairs.length)
    return (
      <Card className="flex flex-col gap-2 p-[22px]" aria-label="Os quatro quadrantes">
        <h2 className="text-section font-bold">Os quatro quadrantes</h2>
        <p className="text-sm text-text-2">
          Ainda não há comparação entre estações para este produto. {r.note}
        </p>
      </Card>
    );

  const pair = pairs.find((p) => p.id === pairId) ?? pairs[0];
  const agree = pair.counts.PAGA_COM_PERDA + pair.counts.NAO_PAGA_SEM_PERDA;
  const mismatches = pair.seasons.filter(
    (s) =>
      s.quadrant === "PAGA_SEM_PERDA" || s.quadrant === "NAO_PAGA_COM_PERDA",
  );

  return (
    <Card
      className="flex flex-col gap-3.5 p-[22px]"
      aria-label="Os quatro quadrantes"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-section font-bold">
            Os quatro quadrantes · risco de base
          </h2>
          <p className="text-small text-text-2">
            {r.method?.label ?? "Estação vizinha como aproximação da chuva na lavra"}
          </p>
        </div>
        <label className="flex flex-col gap-1 text-caption font-semibold text-text-2">
          Estação e cultura
          <Select
            value={pair.id}
            onChange={(e) => setPairId(e.target.value)}
            className="min-w-64"
          >
            {pairs.map((p) => (
              <option key={p.id} value={p.id}>
                {p.reference} × {p.neighbour} · {p.windowLabel}
              </option>
            ))}
          </Select>
        </label>
      </div>

      <p className="text-sm leading-normal">
        O seguro paga pela <strong>{pair.reference}</strong>. Comparámos{" "}
        <strong>{pair.total} épocas</strong> com a{" "}
        <strong>{pair.neighbour}</strong>
        {pair.distanceKm != null
          ? `, a ${formatNumber(pair.distanceKm)} km`
          : ""}
        . Em <strong>{agree}</strong> ({pct(agree, pair.total)}%) as duas
        decidiriam o mesmo. Em{" "}
        <strong>{pair.counts.NAO_PAGA_COM_PERDA}</strong> o seguro não pagou e
        a vizinha pagaria: é o risco de base que mais custa ao agricultor, e
        esses casos vão ao Operador.
      </p>

      <div
        className="grid grid-cols-[auto_1fr_1fr] items-stretch gap-2.5"
        role="table"
        aria-label="O seguro paga ou não, e a estação vizinha pagaria ou não"
      >
        <span />
        <span className="text-small font-semibold text-text-2" role="columnheader">
          A vizinha pagaria
        </span>
        <span className="text-small font-semibold text-text-2" role="columnheader">
          A vizinha não pagaria
        </span>
        <span className="self-center text-small font-semibold text-text-2" role="rowheader">
          O seguro paga
        </span>
        <Cell q="PAGA_COM_PERDA" pair={pair} />
        <Cell q="PAGA_SEM_PERDA" pair={pair} />
        <span className="self-center text-small font-semibold text-text-2" role="rowheader">
          Não paga
        </span>
        <Cell q="NAO_PAGA_COM_PERDA" pair={pair} />
        <Cell q="NAO_PAGA_SEM_PERDA" pair={pair} />
      </div>

      {mismatches.length ? (
        <details className="rounded-card border border-border p-3">
          <summary className="cursor-pointer text-sm font-semibold">
            Ver as épocas em que as duas estações não coincidem (
            {mismatches.length})
          </summary>
          <Table className="tabular mt-2">
            <THead>
              <TR>
                <TH>Época</TH>
                <TH>{pair.reference}</TH>
                <TH>{pair.neighbour}</TH>
                <TH>O que aconteceu</TH>
              </TR>
            </THead>
            <TBody>
              {mismatches.map((s) => {
                const c = CELL[s.quadrant];
                return (
                  <TR key={s.season}>
                    <TD>{s.season}</TD>
                    <TD>
                      {s.referenceMm != null ? formatMm(s.referenceMm) : "n/d"} ·{" "}
                      {paid(s.referencePct)}
                    </TD>
                    <TD>
                      {s.neighbourMm != null ? formatMm(s.neighbourMm) : "n/d"} ·{" "}
                      {paid(s.neighbourPct)}
                    </TD>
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
      {r.method?.limitation ? (
        <p className="text-caption text-text-2">{r.method.limitation}</p>
      ) : null}
    </Card>
  );
}
