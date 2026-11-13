import { Suspense } from "react";
import type { Metadata } from "next";
import { EmitidaScreen } from "@/features/cliente/adesao/emitida-screen";

export const metadata: Metadata = { title: "Apólice emitida" };

export default function Page() {
  return (
    <Suspense>
      <EmitidaScreen />
    </Suspense>
  );
}
