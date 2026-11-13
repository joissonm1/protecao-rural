import { PendingScreen } from "@/components/shared/pending-screen";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PendingScreen title={`Sinistro ${id}`} screen="G5" crumbs={[{ label: "Sinistros (leitura)", href: "/operador/sinistros" }, { label: id }]} />;
}
