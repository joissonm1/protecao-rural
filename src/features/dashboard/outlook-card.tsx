"use client";
import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { OutlookTag } from "@/components/domain/rain-outlook";
import { Card } from "@/components/ui/card";
import { usePortfolioOutlook } from "@/lib/api";
import { formatInt, formatKz, formatNumber } from "@/lib/format";

/**
 * G2 · Previsão da carteira (RN-85, decisão 175): quantas apólices activas devem cair em cada escalão se o resto da
 * época for normal, e a reserva estimada. Só informa: não cria sinistros nem pagamentos. Sem previsão (estações não
 * cobertas pelo modelo, ou rota ainda não publicada), o cartão não aparece.
 */
export function OutlookCard() {
  const q = usePortfolioOutlook();
  const o = q.data;
  if (!o || o.totals.activePolicies === 0) return null;
  const maxTier = Math.max(...o.byTier.map((t) => t.policies), 1);

  return (
    <Card
      className="flex flex-col gap-4 p-5"
      aria-label="Previsão da carteira até ao fim da época"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-section font-bold">Previsão até ao fim da época</h2>
        <OutlookTag clock={o.clock} />
      </div>
      <p className="leading-normal">{o.summary}</p>

      <dl className="tabular grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          ["Reserva estimada", formatKz(o.totals.reserveKz)],
          ["% do capital", `${formatNumber(o.totals.reservePctOfCapital)}%`],
          [
            "Apólices projectadas",
            `${formatInt(o.totals.projectedPolicies)} de ${formatInt(o.totals.activePolicies)}`,
          ],
          ["Com pagamento previsto", formatInt(o.alerts.length)],
        ].map(([k, v]) => (
          <div key={k} className="rounded-control bg-surface-muted p-3">
            <dt className="text-caption text-text-2">{k}</dt>
            <dd className="m-0 font-display text-xl font-bold">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <figure className="flex flex-col gap-2">
          <figcaption className="text-small font-semibold">
            Apólices por escalão previsto
          </figcaption>
          <ul
            className="flex flex-col gap-1.5"
            role="img"
            aria-label={o.byTier
              .map((t) => `${t.payoutPct}%: ${t.policies} apólices`)
              .join("; ")}
          >
            {o.byTier.map((t) => (
              <li
                key={t.payoutPct}
                className="tabular grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-2 text-small"
              >
                <span className="text-text-2">
                  {t.payoutPct === 0 ? "Sem pagar" : `${t.payoutPct}%`}
                </span>
                <span className="h-3 rounded-full bg-neutral-bg">
                  <span
                    className={
                      t.payoutPct > 0
                        ? "block h-3 rounded-full bg-warning"
                        : "block h-3 rounded-full bg-chart-normal"
                    }
                    style={{ width: `${(t.policies / maxTier) * 100}%` }}
                  />
                </span>
                <span className="font-semibold">
                  {formatInt(t.policies)} · {formatKz(t.projectedKz)}
                </span>
              </li>
            ))}
          </ul>
          {o.byStation.length ? (
            <p className="text-caption text-text-2">
              Por estação:{" "}
              {o.byStation
                .map(
                  (s) =>
                    `${s.station} ${formatInt(s.policies)} (${formatKz(s.projectedKz)})`,
                )
                .join(" · ")}
            </p>
          ) : null}
        </figure>

        <div className="flex flex-col gap-2">
          <h3 className="flex items-center gap-2 text-small font-semibold">
            <TriangleAlert className="size-4 text-warning" aria-hidden />{" "}
            Alertas antecipados
          </h3>
          {o.alerts.length === 0 ? (
            <p className="text-small text-text-2">
              Nenhuma apólice com pagamento previsto se o resto da época for
              normal.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="tabular w-full text-small">
                <thead>
                  <tr className="text-left text-caption text-text-2">
                    <th className="py-1.5 pr-3 font-semibold">Apólice</th>
                    <th className="py-1.5 pr-3 font-semibold">Estação</th>
                    <th className="py-1.5 pr-3 text-right font-semibold">
                      % da normal
                    </th>
                    <th className="py-1.5 text-right font-semibold">
                      Previsto
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {o.alerts.slice(0, 6).map((a) => (
                    <tr key={a.policyId} className="border-t border-border">
                      <td className="py-2 pr-3">
                        <Link
                          href={`/gestor/carteira/${encodeURIComponent(a.policyId)}`}
                          className="font-semibold text-info underline-offset-2 hover:underline"
                        >
                          {a.policyId}
                        </Link>
                        <span className="block text-caption text-text-2">
                          {a.productCode}
                        </span>
                      </td>
                      <td className="py-2 pr-3">{a.station ?? "n/d"}</td>
                      <td className="py-2 pr-3 text-right">
                        {formatNumber(a.projectedIndexPct)}%
                      </td>
                      <td className="py-2 text-right font-semibold">
                        {formatKz(a.projectedKz)}{" "}
                        <span className="font-normal text-text-2">
                          ({a.projectedPayoutPct}%)
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <p className="text-caption text-text-2">
        {o.disclaimer} Modelo {o.source.model}. {o.source.limitation ?? ""}
        {o.skipped
          ? ` ${formatInt(o.skipped)} apólices sem previsão (estação fora do modelo).`
          : ""}{" "}
        (RN-85)
      </p>
    </Card>
  );
}
