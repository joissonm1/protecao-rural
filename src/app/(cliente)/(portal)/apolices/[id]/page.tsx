import type { Metadata } from "next";
import { ApoliceScreen } from "@/features/cliente/apolice/apolice-screen";

export const metadata: Metadata = { title: "A minha apólice" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ApoliceScreen id={decodeURIComponent(id)} />;
}
