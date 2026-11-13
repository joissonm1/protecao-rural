import { notFound } from "next/navigation";
import { DemoScreen } from "@/features/demo/demo-screen";
import { DEMO_MODE } from "@/lib/demo-mode";

export const metadata = { title: "Modo demonstração" };

/** G9: só existe com NEXT_PUBLIC_DEMO_MODE ligado (a API também o exige). */
export default function Page() {
  if (!DEMO_MODE) notFound();
  return <DemoScreen />;
}
