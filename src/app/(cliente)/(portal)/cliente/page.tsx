import type { Metadata } from "next";
import { InicioScreen } from "@/features/cliente/inicio/inicio-screen";

export const metadata: Metadata = { title: "Início" };

export default function Page() {
  return <InicioScreen />;
}
