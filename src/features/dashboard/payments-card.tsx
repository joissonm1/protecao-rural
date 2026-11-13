import { StatusBadge } from "@/components/shared";
import { Card } from "@/components/ui/card";
import { TBody, TD, TR, Table } from "@/components/ui/table";
import { formatInt, formatKzMillions } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { PaymentStatus, StatusTotal } from "@/types";

const BAR: Record<PaymentStatus, string> = {
  CONFIRMADO: "bg-success",
  ENVIADO: "bg-info",
  PENDENTE: "bg-chart-normal",
  FALHADO: "bg-error",
};

/** "Pagamentos por estado" do G2: barra proporcional (decorativa) + tabela com ícone e palavra. */
export function PaymentsCard({ rows }: { rows: StatusTotal<PaymentStatus>[] }) {
  const total = rows.reduce((s, r) => s + r.count, 0) || 1;
  return (
    <section aria-labelledby="payments-title" className="flex min-w-0 flex-[1_1_380px]">
      <Card className="flex min-w-0 flex-1 flex-col gap-3.5 p-5">
        <h2 id="payments-title" className="text-section font-bold">
          Pagamentos por estado
        </h2>
        <div className="flex h-3.5 overflow-hidden rounded-chip" aria-hidden>
          {rows.map((r) => (
            <span key={r.status} className={cn(BAR[r.status], "min-w-[3px]")} style={{ width: `${(r.count / total) * 100}%` }} />
          ))}
        </div>
        <Table className="tabular">
          <TBody>
            {rows.map((r) => (
              <TR key={r.status}>
                <TD>
                  <StatusBadge kind="payment" status={r.status} />
                </TD>
                <TD className="text-right">{formatInt(r.count)}</TD>
                <TD className="text-right">{formatKzMillions(r.amount)}</TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </Card>
    </section>
  );
}
