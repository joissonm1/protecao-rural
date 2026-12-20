"use client";
import { OutlookTag } from "@/components/domain/rain-outlook";
import { Card } from "@/components/ui/card";
import { useSourcesOutlook } from "@/lib/api";
import { formatNumber } from "@/lib/format";

const MONTH = [
  "",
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

/**
 * G7 · Modelo da chuva esperada (RN-85, decisão 175): estações cobertas, concordância com as normais do INAMET por
 * produto e estações excluídas. Só alimenta a Previsão; nunca entra na decisão de pagamento.
 */
export function OutlookModelCard() {
  const q = useSourcesOutlook();
  const o = q.data;
  if (!o) return null;
  return (
    <Card
      className="flex flex-col gap-3.5 p-[22px]"
      aria-label="Modelo da chuva esperada"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-section font-bold">Modelo da chuva esperada</h2>
        <OutlookTag />
      </div>
      <p className="text-sm leading-normal text-text-2">
        {o.source.model}
        {o.source.author ? `, de ${o.source.author}` : ""}.{" "}
        {o.source.limitation ?? ""} Comparado com as normais do INAMET
        {o.source.comparedWith ? ` (${o.source.comparedWith})` : ""}. Não decide
        pagamentos (RN-85).
      </p>
      <div className="overflow-x-auto">
        <table className="tabular w-full text-small">
          <thead>
            <tr className="text-left text-caption text-text-2">
              <th className="py-1.5 pr-3 font-semibold">Estação</th>
              <th className="py-1.5 pr-3 font-semibold">
                Concordância com a normal, por produto
              </th>
            </tr>
          </thead>
          <tbody>
            {o.stations.map((s) => (
              <tr key={s.pixelId} className="border-t border-border align-top">
                <td className="py-2 pr-3 font-semibold">
                  {s.station}
                  <span className="block font-mono text-caption font-normal text-text-2">
                    {s.pixelId}
                  </span>
                </td>
                <td className="py-2 pr-3">
                  {s.agreement.length
                    ? s.agreement
                        .map((a) => `${a.productCode} ${formatNumber(a.pct)}%`)
                        .join(" · ")
                    : "n/d"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {o.excluded.length ? (
        <p className="text-small">
          <span className="font-semibold">Excluídas: </span>
          {o.excluded
            .map(
              (e) =>
                `${e.station}${e.peakMonth ? ` (pico em ${MONTH[Number(e.peakMonth)] ?? e.peakMonth})` : ""}: ${e.reason}`,
            )
            .join(" · ")}
        </p>
      ) : null}
      {o.source.fileSha256 ? (
        <p className="text-caption text-text-2">
          Ficheiro do modelo SHA-256{" "}
          <span className="font-mono">{o.source.fileSha256.slice(0, 16)}…</span>
        </p>
      ) : null}
    </Card>
  );
}
