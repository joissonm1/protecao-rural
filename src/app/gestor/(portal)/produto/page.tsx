import { Suspense } from "react";
import { ProductScreen } from "@/features/product/product-screen";

export const metadata = { title: "Produto" };

export default function Page() {
  return (
    <Suspense>
      <ProductScreen />
    </Suspense>
  );
}
