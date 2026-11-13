"use client";
import { PageHeader } from "@/components/shared";
import { PolicyDetail } from "./policy-detail";

/** Página `/gestor/carteira/[id]` do G4: o mesmo detalhe do painel, em página própria. */
export function PolicyDetailScreen({ id }: { id: string }) {
  return (
    <>
      <PageHeader title={`Apólice ${id}`} crumbs={[{ label: "Carteira", href: "/gestor/carteira" }, { label: id }]} />
      <div className="max-w-2xl">
        <PolicyDetail id={id} variant="page" />
      </div>
      <p className="text-caption text-text-2">Nomes e números fictícios de demonstração.</p>
    </>
  );
}
