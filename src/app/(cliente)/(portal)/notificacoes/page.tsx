import type { Metadata } from "next";
import { AvisosScreen } from "@/features/cliente/avisos/avisos-screen";

export const metadata: Metadata = { title: "Avisos" };

export default function Page() {
  return <AvisosScreen />;
}
