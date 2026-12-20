"use client";
import type * as React from "react";
import { useState } from "react";
import { PageHeader } from "@/components/shared";
import { Alert } from "@/components/ui/alert";
import { Card } from "@/components/ui/card";
import { useRouter, useSearchParams } from "next/navigation";
import { useProduct, useProductCatalog } from "@/lib/api";
import { ProductEditor } from "./product-editor";

/** Sem `?produto=`, o gateway abre o produto piloto. */
const PILOT = "piloto";

/**
 * G3 Produto e versões: escolhe o produto (decisão 177: há um por cultura e província), edita o rascunho e publica.
 * Os produtos fora da zona coberta continuam editáveis, mas aparecem marcados como «fora da zona».
 */
export function ProductScreen() {
  const router = useRouter();
  const params = useSearchParams();
  const id = params.get("produto") ?? PILOT;
  const catalog = useProductCatalog();
  const { data: product, isPending, isError, refetch } = useProduct(id);
  const [notice, setNotice] = useState<React.ComponentProps<typeof ProductEditor>["notice"]>();

  // Mostra o rascunho; sem rascunho, a versão em vigor (só de leitura).
  const shown = product?.versions.find((v) => v.status === "RASCUNHO") ?? product?.versions.find((v) => v.status === "PUBLICADA");

  return (
    <>
      <PageHeader
        title={product ? `Produto · ${product.name}` : "Produto"}
        crumbs={[{ label: "Produto" }, { label: "Versões" }]}
      />
      {catalog.data?.length ? (
        <label className="flex max-w-xl flex-col gap-1.5 text-sm font-semibold">
          Produto a editar
          <select
            className="min-h-10 rounded-control border border-border bg-surface px-3 font-normal"
            value={product?.id ?? ""}
            onChange={(e) => router.replace(`/gestor/produto?produto=${encodeURIComponent(e.target.value)}`)}
          >
            {[...catalog.data]
              .sort((a, b) => Number(b.available !== false) - Number(a.available !== false) || a.name.localeCompare(b.name))
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                  {c.pilot ? " · piloto" : ""}
                  {c.available === false ? " · fora da zona coberta" : ""}
                </option>
              ))}
          </select>
        </label>
      ) : null}
      {isPending ? (
        <Card className="p-6 text-sm text-text-2" aria-busy>
          A carregar o produto…
        </Card>
      ) : isError || !shown ? (
        <Alert tone="err">
          Não foi possível carregar o produto.{" "}
          <button type="button" className="cursor-pointer font-semibold underline" onClick={() => refetch()}>
            Tentar de novo
          </button>
        </Alert>
      ) : (
        <ProductEditor key={`${shown.version}-${shown.status}`} product={product} version={shown} notice={notice} onNotice={setNotice} />
      )}
    </>
  );
}
