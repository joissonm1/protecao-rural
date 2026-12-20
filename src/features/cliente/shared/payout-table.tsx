import type { PayoutRow, ProductDirection } from "@/types";
import { formatKz } from "@/lib/format";
import { cn } from "@/lib/utils";
import { SEVERITY_LABEL } from "@/components/domain/severity";
import { pctOfNormalText } from "@/lib/payout-steps";

/**
 * Tabela de indemnização "Se chover → Recebe", com a linha do cenário actual destacada.
 * Quando a API devolve o nível (RN-14), mostra-o com nome simples por baixo do valor da chuva; nos produtos do Anexo A.5
 * mostra também o limite em % da chuva normal.
 */
export function PayoutTable({
  rows,
  highlight,
  caption,
  rainHeader = "Se chover",
  direction,
}: {
  rows: PayoutRow[];
  highlight?: number;
  caption?: string;
  rainHeader?: string;
  /** Com a direcção, cada linha ganha um nome simples («Seca leve», «Chuva a mais: severa», «Sem pagamento»). */
  direction?: ProductDirection;
}) {
  return (
    <table className="w-full border-collapse text-sm tabular">
      {caption ? (
        <caption className="pb-1.5 text-left text-small text-text-2">
          {caption}
        </caption>
      ) : null}
      <thead>
        <tr className="bg-surface-muted">
          <th
            scope="col"
            className="border-b border-border px-2.5 py-2 text-left text-caption font-semibold tracking-[.04em] text-text-2 uppercase"
          >
            {rainHeader}
          </th>
          <th
            scope="col"
            className="border-b border-border px-2.5 py-2 text-right text-caption font-semibold tracking-[.04em] text-text-2 uppercase"
          >
            Recebe
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => {
          const on = i === highlight;
          return (
            <tr
              key={r.label}
              aria-current={on ? "true" : undefined}
              className={cn(on && "bg-primary-tint font-bold text-primary")}
            >
              <td className="border-b border-border-subtle px-2.5 py-2.5">
                {direction ? (
                  <span className="block font-semibold">
                    {caseName(r, direction)}
                  </span>
                ) : null}
                {r.label}
                {r.pctOfNormal !== undefined ? (
                  <span
                    className={cn(
                      "block text-caption font-normal",
                      on ? "text-primary" : "text-text-2",
                    )}
                  >
                    {pctOfNormalText(r.pctOfNormal)}
                  </span>
                ) : null}
                {!direction && r.severity && r.severity !== "SEM_EVENTO" ? (
                  <span
                    className={cn(
                      "block text-caption font-normal",
                      on ? "text-primary" : "text-text-2",
                    )}
                  >
                    Severidade {SEVERITY_LABEL[r.severity].toLowerCase()}
                  </span>
                ) : null}
              </td>
              <td className="border-b border-border-subtle px-2.5 py-2.5 text-right font-semibold">
                {formatKz(r.payout)}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/** Nome simples de cada caso da tabela (decisão 185). */
function caseName(r: PayoutRow, d: ProductDirection): string {
  if (!r.severity || r.severity === "SEM_EVENTO" || r.payout === 0)
    return "Sem pagamento";
  const level = SEVERITY_LABEL[r.severity].toLowerCase();
  return d === "EXCESSO"
    ? `Chuva a mais: ${level}`
    : d === "SECA"
      ? `Seca ${level}`
      : `Nível ${level}`;
}
