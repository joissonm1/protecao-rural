"use client";
import { CloudSun } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatKz, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { RainOutlook } from "@/types";

/**
 * Previsão: chuva esperada até ao fim da época (RN-85, decisão 175). Usado no cliente (C3/Início), no O2 e no G4.
 * Só informa: o pagamento sai sempre da chuva medida no fim da época. Por isso leva sempre a etiqueta «Previsão»
 * e o aviso da API por baixo. `audience` muda o vocabulário: «limite» para o agricultor, «limiar de activação» no portal.
 */

const MONTHS = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
];
const monthName = (ym: string) => MONTHS[Number(ym.slice(5, 7)) - 1] ?? ym;
const ddmm = (iso: string) =>
  iso ? iso.slice(0, 10).split("-").reverse().join("/") : "";
const mm = (v: number) => `${formatNumber(v)} mm`;

export function OutlookTag({ clock }: { clock?: RainOutlook["clock"] }) {
  return (
    <span className="flex flex-wrap items-center gap-2">
      <Badge tone="info">
        <CloudSun aria-hidden /> Previsão
      </Badge>
      {clock === "SIMULADO" ? (
        <Badge tone="warn">Relógio simulado</Badge>
      ) : null}
    </span>
  );
}

/** Barra: chuva medida + chuva esperada até ao fim, com o limite e a chuva normal marcados. */
export function OutlookBar({
  o,
  audience,
}: {
  o: RainOutlook;
  audience: "cliente" | "portal";
}) {
  const top = Math.max(o.projectedMm, o.normalMm, o.triggerMm, 1) * 1.08;
  const at = (v: number) => `${Math.min(100, (v / top) * 100)}%`;
  const limit = audience === "cliente" ? "Limite" : "Limiar de activação";
  return (
    <div className="flex flex-col gap-2">
      <div
        className="relative h-4 overflow-hidden rounded-full bg-neutral-bg"
        role="img"
        aria-label={`Chuva medida ${mm(o.observedMm)}; chuva esperada até ao fim ${mm(o.expectedRemainingMm)}; total previsto ${mm(o.projectedMm)}. ${limit} ${mm(o.triggerMm)}; chuva normal ${mm(o.normalMm)}.`}
      >
        <span
          className="absolute inset-y-0 left-0 bg-chart-rain"
          style={{ width: at(o.observedMm) }}
        />
        <span
          className="absolute inset-y-0 bg-chart-rain/35"
          style={{
            left: at(o.observedMm),
            width: `calc(${at(o.projectedMm)} - ${at(o.observedMm)})`,
          }}
        />
        <span
          className="absolute -inset-y-0.5 w-[3px] bg-error"
          style={{ left: at(o.triggerMm) }}
          aria-hidden
        />
        <span
          className="absolute -inset-y-0.5 w-0.5 border-l-2 border-dashed border-chart-normal"
          style={{ left: at(o.normalMm) }}
          aria-hidden
        />
      </div>
      <ul className="tabular flex flex-wrap gap-x-4 gap-y-1 text-caption text-text-2">
        <li className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-chart-rain" aria-hidden />{" "}
          Medida {mm(o.observedMm)}
        </li>
        <li className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-chart-rain/35" aria-hidden />{" "}
          Esperada {mm(o.expectedRemainingMm)}
        </li>
        <li className="flex items-center gap-1.5">
          <span className="h-2.5 w-[3px] bg-error" aria-hidden /> {limit}{" "}
          {mm(o.triggerMm)}
        </li>
        <li className="flex items-center gap-1.5">
          <span
            className="h-2.5 border-l-2 border-dashed border-chart-normal"
            aria-hidden
          />{" "}
          Normal {mm(o.normalMm)}
        </li>
      </ul>
    </div>
  );
}

/** Chuva esperada nos meses que faltam (só os meses com dias por chover). */
function OutlookMonths({ o }: { o: RainOutlook }) {
  const months = o.months.filter((m) => m.daysRemaining > 0);
  if (!months.length) return null;
  const top = Math.max(...months.map((m) => m.expectedMm), 1);
  return (
    <figure className="flex flex-col gap-1.5">
      <figcaption className="text-caption font-semibold text-text-2">
        Chuva esperada nos meses que faltam
      </figcaption>
      <ul
        className="flex items-end gap-2"
        role="img"
        aria-label={months
          .map((m) => `${monthName(m.month)} ${mm(m.expectedMm)}`)
          .join("; ")}
      >
        {months.map((m) => (
          <li
            key={m.month}
            className="flex min-w-0 flex-1 flex-col items-center gap-1"
          >
            <span className="tabular text-[11px] text-text-2">
              {Math.round(m.expectedMm)}
            </span>
            <span
              className="w-full max-w-10 rounded-t-sm bg-chart-rain/60"
              style={{ height: `${Math.max(4, (m.expectedMm / top) * 56)}px` }}
            />
            <span className="text-[11px] text-text-2">
              {monthName(m.month)}
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

/** Cartão completo. `title` muda por ecrã; o resto é igual em todos os perfis. */
export function RainOutlookCard({
  o,
  audience,
  title = "Até ao fim da época",
  className,
}: {
  o: RainOutlook;
  audience: "cliente" | "portal";
  title?: string;
  className?: string;
}) {
  const rows: [string, string][] = [
    ["Chuva medida até hoje", mm(o.observedMm)],
    ["Chuva esperada até ao fim", mm(o.expectedRemainingMm)],
    [
      "Total previsto",
      `${mm(o.projectedMm)} (${formatNumber(o.projectedIndexPct)}% da normal)`,
    ],
    [
      audience === "cliente" ? "Limite" : "Limiar de activação",
      mm(o.triggerMm),
    ],
    [
      audience === "cliente"
        ? "Se a previsão se confirmar"
        : "Pagamento projectado",
      `${formatKz(o.projectedKz)} (${formatNumber(o.projectedPayoutPct)}%)`,
    ],
  ];
  return (
    <section
      aria-label={`Previsão: ${title}`}
      className={cn("flex flex-col gap-3", className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[18px] font-bold">{title}</h2>
        <OutlookTag clock={o.clock} />
      </div>
      <p className="leading-normal">{o.summary}</p>
      {o.status !== "ANTES_DA_JANELA" ? (
        <OutlookBar o={o} audience={audience} />
      ) : null}
      <OutlookMonths o={o} />
      <p className="text-caption text-text-2">{o.disclaimer}</p>
      <details className="group rounded-control border border-border bg-surface">
        <summary className="flex min-h-12 cursor-pointer items-center px-3.5 text-sm font-semibold text-info">
          Ver cálculo
        </summary>
        <div className="flex flex-col gap-2.5 border-t border-border px-3.5 py-3">
          <dl className="flex flex-col gap-1.5 text-sm">
            {rows.map(([k, v]) => (
              <div
                key={k}
                className="flex items-baseline justify-between gap-4"
              >
                <dt className="shrink-0 text-text-2">{k}</dt>
                <dd className="tabular min-w-0 text-right font-semibold">
                  {v}
                </dd>
              </div>
            ))}
          </dl>
          <p className="text-caption text-text-2">
            Época de {ddmm(o.windowFrom)} a {ddmm(o.windowTo)}, contas feitas a{" "}
            {ddmm(o.asOfDate)}. A chuva esperada é a de um ano típico
            {o.source.station ? ` na estação ${o.source.station}` : ""},
            aprendida com os anos passados: não adivinha se este ano vai ser
            seco ou chuvoso.
          </p>
          {audience === "portal" ? (
            <p className="text-caption text-text-2">
              Modelo {o.source.model}
              {o.source.author ? `, de ${o.source.author}` : ""}.{" "}
              {o.source.limitation ?? ""}
              {o.formula ? ` Fórmula: ${o.formula}.` : ""}
              {o.source.fileSha256 ? (
                <>
                  {" "}
                  SHA-256{" "}
                  <span className="font-mono">
                    {o.source.fileSha256.slice(0, 16)}…
                  </span>
                </>
              ) : null}{" "}
              (RN-85)
            </p>
          ) : null}
        </div>
      </details>
    </section>
  );
}
