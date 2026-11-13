import type { Metadata } from "next";
import { SimularScreen } from "@/features/cliente/simular/simular-screen";

export const metadata: Metadata = { title: "Simular o seguro" };

export default function Page() {
  return <SimularScreen />;
}
