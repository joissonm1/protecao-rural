import { Suspense } from "react";
import type { Metadata } from "next";
import { ReclamacaoScreen } from "@/features/cliente/reclamacao/reclamacao-screen";

export const metadata: Metadata = { title: "Fazer uma reclamação" };

export default function Page() {
  return (
    <Suspense>
      <ReclamacaoScreen />
    </Suspense>
  );
}
