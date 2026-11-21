"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { Link2, X } from "lucide-react";
import { HashText, PageHeader, RuleTag } from "@/components/shared";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input, Select } from "@/components/ui/input";
import { TBody, TD, TH, THead, TR, Table } from "@/components/ui/table";
import { useAudit, useVerifyAudit } from "@/lib/api";
import { formatDate, formatDateTimeSeconds, formatInt } from "@/lib/format";
import { oneOf, useListParams } from "@/lib/use-list-params";
import { AUDIT_DEFAULT_FROM, AUDIT_DEFAULT_TO } from "@/mocks/constants";
import type { AuditEntity } from "@/types";

const ENTITIES: Record<AuditEntity, string> = {
  APOLICE: "Apólice",
  SINISTRO: "Sinistro",
  PAGAMENTO: "Pagamento",
  PRODUTO: "Produto",
  DECISAO_OPERADOR: "Decisão do operador",
};
const ENTITY_KEYS = Object.keys(ENTITIES) as AuditEntity[];
const isDay = (v: string | undefined) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : undefined);

/**
 * G8 Auditoria. Filtros nos search params: `entidade`, `id` (vem do G4 e do G5), `de`, `ate`.
 * Ao abrir sem filtros, o intervalo é o do design (01/03/2019–02/04/2019); depois pode limpar-se.
 * A cadeia de hash verifica-se ao abrir (na API) e de cada vez que se carrega no botão; aqui só se mostra o resultado.
 */
export function AuditScreen() {
  const params = useListParams();
  const entity = oneOf(params.get("entidade"), ENTITY_KEYS);
  const id = params.get("id");
  const from = isDay(params.get("de"));
  const to = isDay(params.get("ate"));
  const list = useAudit({ entity, id, from, to });
  const verify = useVerifyAudit();

  // Intervalo do design, uma só vez e só se a tela abriu sem filtros (uma ligação do G4/G5 traz `id`; limpar um campo é sempre respeitado).
  const defaulted = useRef(false);
  const hasFilter = Boolean(entity || id || from || to);
  useEffect(() => {
    if (defaulted.current) return;
    defaulted.current = true;
    if (!hasFilter) params.set({ de: AUDIT_DEFAULT_FROM, ate: AUDIT_DEFAULT_TO });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só no arranque
  }, []);

  // Verificação inicial, uma vez (o design abre com o resultado à vista).
  const { mutate } = verify;
  useEffect(() => mutate(), [mutate]);

  const items = list.data ?? [];
  const v = verify.data;

  return (
    <>
      <PageHeader title="Auditoria" />

      <Card className="flex flex-wrap items-end gap-3 p-3.5">
        <Field id="entidade" label="Entidade" className="flex-[1_1_180px]">
          <Select value={entity ?? ""} onChange={(e) => params.set({ entidade: e.target.value })}>
            <option value="">Todas</option>
            {ENTITY_KEYS.map((k) => (
              <option key={k} value={k}>
                {ENTITIES[k]}
              </option>
            ))}
          </Select>
        </Field>
        <Field id="de" label="De" className="flex-[1_1_160px]">
          <Input type="date" className="tabular" value={from ?? ""} max={to} onChange={(e) => params.set({ de: e.target.value })} />
        </Field>
        <Field id="ate" label="Até" className="flex-[1_1_160px]">
          <Input type="date" className="tabular" value={to ?? ""} min={from} onChange={(e) => params.set({ ate: e.target.value })} />
        </Field>
        <Button onClick={() => verify.mutate()} disabled={verify.isPending}>
          <Link2 aria-hidden /> Verificar cadeia de hash
        </Button>
      </Card>

      {id ? (
        <p className="flex flex-wrap items-center gap-2 text-small">
          <span className="text-text-2">Filtrado por</span>
          <Badge tone="neu" size="lg" className="font-mono">
            {id}
          </Badge>
          <Link href={params.href({ id: undefined, entidade: undefined })} replace className="flex items-center gap-1 font-semibold">
            <X className="size-4" aria-hidden /> Limpar
          </Link>
        </p>
      ) : null}

      {verify.isError ? (
        <Alert tone="err">Não foi possível verificar a cadeia. Tente de novo.</Alert>
      ) : v ? (
        v.ok ? (
          <Alert tone="ok">
            <strong>Cadeia íntegra.</strong> {formatInt(v.checked)} registos verificados de {formatDate(v.since)} até agora. Nenhum registo foi
            alterado ou apagado.
          </Alert>
        ) : (
          <Alert tone="err">
            <strong>Cadeia quebrada.</strong> {formatInt(v.checked)} registos verificados de {formatDate(v.since)} até agora. Há registos
            alterados ou em falta.
          </Alert>
        )
      ) : (
        <Alert tone="info">A verificar a cadeia de hash…</Alert>
      )}

      <Card className="overflow-hidden" aria-label="Registo de auditoria">
        {list.isError ? (
          <Alert tone="err" className="m-4">
            Não foi possível carregar o registo.{" "}
            <button type="button" className="cursor-pointer font-semibold underline" onClick={() => list.refetch()}>
              Tentar de novo
            </button>
          </Alert>
        ) : (
          <Table className="tabular">
            <THead>
              <TR>
                <TH>Data e hora</TH>
                <TH>Actor</TH>
                <TH>Operação</TH>
                <TH>Entidade</TH>
                <TH>Regra</TH>
                <TH>Hash</TH>
                <TH>Hash anterior</TH>
              </TR>
            </THead>
            <TBody>
              {items.length === 0 ? (
                <TR>
                  <TD colSpan={7} className="py-6 text-text-2">
                    {list.isPending ? "A carregar…" : "Nenhum registo corresponde aos filtros."}
                  </TD>
                </TR>
              ) : null}
              {items.map((a) => (
                <TR key={a.hash}>
                  <TD className="font-mono whitespace-nowrap">{formatDateTimeSeconds(a.at)}</TD>
                  <TD>{a.actor}</TD>
                  <TD className="font-mono font-semibold">{a.operation}</TD>
                  <TD className="font-mono">{a.entityId}</TD>
                  <TD>{a.rule ? <RuleTag rule={a.rule} /> : "n/d"}</TD>
                  <TD>
                    <HashText value={a.hash} />
                  </TD>
                  <TD>
                    <HashText value={a.prevHash} className="text-text-3" />
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </Card>
      <p className="text-caption text-text-2">Registo só de escrita: cada linha guarda o hash da anterior. Dados de demonstração.</p>
    </>
  );
}
