import type { Metadata } from "next";
import { LavraScreen } from "@/features/cliente/lavra/lavra-screen";

export const metadata: Metadata = { title: "A minha lavra" };

export default function Page() {
  return <LavraScreen />;
}
