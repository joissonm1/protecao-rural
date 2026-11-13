import type { Metadata } from "next";
import { ApolicesList } from "@/features/cliente/apolice/apolices-list";

export const metadata: Metadata = { title: "A minha apólice" };

export default function Page() {
  return <ApolicesList />;
}
