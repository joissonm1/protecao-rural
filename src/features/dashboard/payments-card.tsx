import { StatusBadge } from "@/components/shared";
import { Card } from "@/components/ui/card";
import { TBody, TD, TR, Table } from "@/components/ui/table";
import { PaymentsBars } from "./payments-bars";
import { formatInt, formatKzMillions } from "@/lib/format";
import type { PaymentStatus, StatusTotal } from "@/types";

/** "Pagamentos por estado" do G2: gráfico de barras (decorativo, uma barra em destaque) + tabela com ícone e palavra. */
export function PaymentsCard({ rows }: { rows: StatusTotal<PaymentStatus>[] }) {
  return (
    <section aria-labelledby="payments-title" className="flex min-w-0 flex-[1_1_340px]">
      <Card soft className="flex min-w-0 flex-1 flex-col gap-4 p-6">
        <h2 id="payments-title" className="text-section font-semibold">
          Pagamentos por estado
        </h2>
        <PaymentsBars rows={rows} />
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
