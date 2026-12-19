"use client";
import Link from "next/link";
import { Link2 } from "lucide-react";
import { PageHeader } from "@/components/shared";
import { Button } from "@/components/ui/button-custom";
import { ClaimDetail } from "./claim-detail";

/** Página `/[id]` do G5 (Gestor) e `/operador/sinistros/[id]` (Operador, `readOnly`): o mesmo detalhe do painel. */
export function ClaimDetailScreen({ id, readOnly = false }: { id: string; readOnly?: boolean }) {
  const list = readOnly ? { label: "Sinistros (leitura)", href: "/operador/sinistros" } : { label: "Sinistros", href: "/gestor/sinistros" };
  return (
    <>
      <PageHeader
        title={`Sinistro ${id}`}
        crumbs={[list, { label: id }]}
        actions={
          readOnly ? null : (
            <Button asChild variant="secondary" size="sm">
              <Link href={`/gestor/auditoria?entidade=SINISTRO&id=${id}`}>
                <Link2 aria-hidden /> Ver evidência na auditoria
              </Link>
            </Button>
          )
        }
      />
      <ClaimDetail id={id} variant="page" readOnly={readOnly} />
      <p className="text-caption text-text-2">Dados fictícios de demonstração.</p>
    </>
  );
}
