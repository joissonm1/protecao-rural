import { PendingScreen } from "@/components/shared/pending-screen";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PendingScreen title={`Caso ${id}`} screen="O2" crumbs={[{ label: "Fila de excepções", href: "/operador" }, { label: id }]} />;
}
