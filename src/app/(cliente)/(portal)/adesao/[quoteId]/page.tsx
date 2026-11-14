import { Suspense } from "react";
import type { Metadata } from "next";
import { AdesaoScreen } from "@/features/cliente/adesao/adesao-screen";

export const metadata: Metadata = { title: "Condições do seguro" };

export default async function Page({ params }: { params: Promise<{ quoteId: string }> }) {
  const { quoteId } = await params;
  return (
    <Suspense>
      <AdesaoScreen quoteId={decodeURIComponent(quoteId)} />
    </Suspense>
  );
}
