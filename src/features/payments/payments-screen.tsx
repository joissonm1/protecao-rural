"use client";
import Link from "next/link";
import { ChevronRight, CircleCheck, CircleX, Clock, RotateCcw } from "lucide-react";
import { PageHeader, SearchField, StatCard, StatusBadge, statusLabel } from "@/components/shared";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button-custom";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/input";
import { TBody, TD, TH, THead, TR, Table } from "@/components/ui/table";
import { ApiRequestError, useDashboard, usePayments, useRetryPayment } from "@/lib/api";
import { formatInt, formatKz, formatKzMillions } from "@/lib/format";
import { oneOf, useListParams } from "@/lib/use-list-params";
import type { PaymentStatus } from "@/types";

const STATUSES = ["CONFIRMADO", "ENVIADO", "PENDENTE", "FALHADO"] as const satisfies readonly PaymentStatus[];

/** Cartões de totais: ícone e detalhe como no design (os totais vêm do painel, são os de toda a campanha). */
const CARDS = {
  CONFIRMADO: { label: "Confirmados", icon: <CircleCheck aria-hidden />, color: "text-success", detail: null },
  ENVIADO: { label: "Enviados", icon: <ChevronRight aria-hidden />, color: "text-info", detail: "Aguardam confirmação" },
  PENDENTE: { label: "Pendentes", icon: <Clock aria-hidden />, color: "text-text-2", detail: "Na fila de envio" },
  FALHADO: { label: "Falhados", icon: <CircleX aria-hidden />, color: "text-error", detail: "Após 3 tentativas · RN-71" },
} satisfies Record<PaymentStatus, { label: string; icon: React.ReactNode; color: string; detail: string | null }>;

/** G6 Pagamentos: totais por estado, aviso dos falhados, lista com filtros no URL e "Tentar de novo". */
export function PaymentsScreen() {
  const params = useListParams();
  const status = oneOf(params.get("estado"), STATUSES);
  const q = params.get("q") ?? "";
  const list = usePayments({ status, q: q || undefined });
  const dash = useDashboard();
  const retry = useRetryPayment();
  const items = list.data ?? [];
  const failed = items.filter((p) => p.status === "FALHADO");

  return (
    <>
      <PageHeader title="Pagamentos" />

      <section aria-labelledby="totals-title" className="flex flex-col gap-2">
        <p id="totals-title" className="label-caps text-text-2">
          Totais de toda a campanha
        </p>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
          {STATUSES.map((s) => {
            const row = dash.data?.paymentsByStatus.find((r) => r.status === s);
            const c = CARDS[s];
            return (
              <StatCard
                key={s}
                label={c.label}
                icon={c.icon}
                iconClassName={c.color}
                value={row ? formatInt(row.count) : "n/d"}
                detail={s === "CONFIRMADO" ? (row ? formatKzMillions(row.amount) : "") : c.detail}
              />
            );
          })}
        </div>
      </section>

      {failed.map((p) => (
        <Alert key={p.id} tone="err">
          <strong>
            {p.id} falhou {p.attempts} vezes
          </strong>
          {p.failureReason ? ` (${p.failureReason})` : null}. Contacte o cliente pela cooperativa ou tente de novo depois de actualizar o
          número. Cada nova tentativa usa a mesma chave de idempotência.
        </Alert>
      ))}
      {retry.isError ? (
        <Alert tone="err">
          {retry.error instanceof ApiRequestError ? retry.error.message : "Não foi possível tentar de novo."}
        </Alert>
      ) : null}

      <Card className="flex flex-wrap items-end gap-3 p-3.5">
        <Field id="q" label="Procurar" className="flex-[2_1_260px]">
          <SearchField value={q} placeholder="N.º da ordem, do sinistro, cliente ou referência" onSearch={(v) => params.set({ q: v })} />
        </Field>
        <Field id="estado" label="Estado" className="flex-[1_1_160px]">
          <Select value={status ?? ""} onChange={(e) => params.set({ estado: e.target.value })}>
            <option value="">Todos</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {statusLabel("payment", s)}
              </option>
            ))}
          </Select>
        </Field>
      </Card>

      <Card className="overflow-hidden" aria-label="Pagamentos">
        {list.isError ? (
          <Alert tone="err" className="m-4">
            Não foi possível carregar os pagamentos.{" "}
            <button type="button" className="cursor-pointer font-semibold underline" onClick={() => list.refetch()}>
              Tentar de novo
            </button>
          </Alert>
        ) : (
          <Table className="tabular">
            <THead>
              <TR>
                <TH>Ordem</TH>
                <TH>Sinistro</TH>
                <TH>Cliente</TH>
                <TH className="text-right">Valor</TH>
                <TH>Estado</TH>
                <TH>Tentativas</TH>
                <TH>Referência</TH>
                <TH>
                  <span className="sr-only">Acções</span>
                </TH>
              </TR>
            </THead>
            <TBody>
              {items.length === 0 ? (
                <TR>
                  <TD colSpan={8} className="py-6 text-text-2">
                    {list.isPending ? "A carregar…" : "Nenhum pagamento corresponde aos filtros."}
                  </TD>
                </TR>
              ) : null}
              {items.map((p) => (
                <TR key={p.id}>
                  <TD className="font-mono whitespace-nowrap">{p.id}</TD>
                  <TD className="whitespace-nowrap">
                    <Link href={`/gestor/sinistros/${p.claimId}`}>{p.claimId}</Link>
                  </TD>
                  <TD>{p.clientName}</TD>
                  <TD className="text-right whitespace-nowrap">{formatKz(p.amount)}</TD>
                  <TD className="whitespace-nowrap">
                    <StatusBadge kind="payment" status={p.status} />
                  </TD>
                  <TD>
                    {p.attempts}/{p.maxAttempts}
                  </TD>
                  <TD className="font-mono">{p.reference ?? "n/d"}</TD>
                  <TD>
                    {p.status === "FALHADO" ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => retry.mutate(p.id)}
                        disabled={retry.isPending}
                        aria-label={`Tentar de novo ${p.id}`}
                      >
                        <RotateCcw aria-hidden /> Tentar de novo
                      </Button>
                    ) : null}
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </Card>
      <p className="text-caption text-text-2">Pagamentos simulados. Nenhuma transferência real é feita no protótipo.</p>
    </>
  );
}
