"use client";
import Link from "next/link";
import { PageHeader, RuleTag, StatusBadge } from "@/components/shared";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button-custom";
import { Card } from "@/components/ui/card";
import { TBody, TD, TH, THead, TR, Table } from "@/components/ui/table";
import { useExceptions } from "@/lib/api";
import { oneOf, useListParams } from "@/lib/use-list-params";
import { useDemoClockStore } from "@/stores/demo-clock";
import { formatAge, formatDue } from "./format";
import { REASONS, ReasonChips } from "./reason-chips";

const TABLE_ID = "exceptions-table";

/**
 * O1 Fila de excepções. Filtro por motivo nos search params (`motivo`). `decidido` (vem do O2) mostra a confirmação.
 * O Gestor também abre esta tela (decisão 14); o caso de limite de carteira aparece só para leitura (RN-54).
 */
export function ExceptionsScreen() {
  const params = useListParams();
  const reason = oneOf(params.get("motivo"), REASONS);
  const decided = params.get("decidido");
  const now = useDemoClockStore((s) => s.simulated);
  const all = useExceptions();
  const list = useExceptions({ reason });
  const items = list.data ?? [];

  return (
    <>
      <PageHeader title="Fila de excepções" />

      {decided ? (
        <Alert tone="ok">
          <strong>Decisão registada.</strong> O caso {decided} saiu da fila e o cliente recebe um SMS com o resultado.
        </Alert>
      ) : null}

      <ReasonChips value={reason} onChange={(r) => params.set({ motivo: r, decidido: undefined })} cases={all.data ?? []} controls={TABLE_ID} />

      <Card id={TABLE_ID} className="overflow-hidden" aria-label="Casos">
        {list.isError ? (
          <Alert tone="err" className="m-4">
            Não foi possível carregar a fila.{" "}
            <button type="button" className="cursor-pointer font-semibold underline" onClick={() => list.refetch()}>
              Tentar de novo
            </button>
          </Alert>
        ) : (
          <Table className="tabular">
            <THead>
              <TR>
                <TH>Caso</TH>
                <TH>Motivo</TH>
                <TH>Apólice</TH>
                <TH>Evidência</TH>
                <TH>Há</TH>
                <TH>Prazo</TH>
                <TH>
                  <span className="sr-only">Acção</span>
                </TH>
              </TR>
            </THead>
            <TBody>
              {items.length === 0 ? (
                <TR>
                  <TD colSpan={7} className="py-6 text-text-2">
                    {list.isPending ? "A carregar…" : "Nenhum caso na fila."}
                  </TD>
                </TR>
              ) : null}
              {items.map((c) => (
                <TR key={c.id}>
                  <TD>
                    <Link href={`/operador/casos/${c.id}`} className="font-semibold">
                      {c.id}
                    </Link>
                  </TD>
                  <TD className="whitespace-nowrap">
                    <StatusBadge kind="exception" status={c.reason} />
                  </TD>
                  <TD>{c.policyLabel}</TD>
                  <TD>{c.evidence}</TD>
                  <TD className="whitespace-nowrap">{formatAge(c.openedAt, now)}</TD>
                  <TD>{formatDue(c.dueAt)}</TD>
                  <TD>
                    <Button asChild variant="secondary" size="sm">
                      <Link href={`/operador/casos/${c.id}`} aria-label={`Analisar ${c.id}`}>
                        Analisar
                      </Link>
                    </Button>
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </Card>
      <p className="text-small text-text-2">
        O caso de limite de carteira é decidido pelo Gestor (<RuleTag rule="RN-54" />); aparece aqui só para leitura.
      </p>
      <p className="text-small text-text-2">
        A segunda opinião só sinaliza: abre o caso, mas quem decide é o Operador, com evidência (<RuleTag rule="RN-85" />).
      </p>
    </>
  );
}
