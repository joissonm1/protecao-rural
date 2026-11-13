import type { Metadata } from "next";
import { PrintScreen } from "@/features/cliente/apolice/print-screen";

export const metadata: Metadata = { title: "Apólice para imprimir" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PrintScreen id={decodeURIComponent(id)} />;
}
