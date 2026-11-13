"use client";
import type * as React from "react";
import { useState } from "react";
import { PageHeader } from "@/components/shared";
import { Alert } from "@/components/ui/alert";
import { Card } from "@/components/ui/card";
import { useProduct } from "@/lib/api";
import { PRODUCT_ID } from "@/mocks/constants";
import { ProductEditor } from "./product-editor";

/** G3 Produto e versões: edita o rascunho e publica a versão. */
export function ProductScreen() {
  const { data: product, isPending, isError, refetch } = useProduct(PRODUCT_ID);
  const [notice, setNotice] = useState<React.ComponentProps<typeof ProductEditor>["notice"]>();

  // Mostra o rascunho; sem rascunho, a versão em vigor (só de leitura).
  const shown = product?.versions.find((v) => v.status === "RASCUNHO") ?? product?.versions.find((v) => v.status === "PUBLICADA");

  return (
    <>
      <PageHeader
        title={product ? `Produto · ${product.name}` : "Produto"}
        crumbs={[{ label: "Produto" }, { label: "Versões" }]}
      />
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
