import { PendingScreen } from "@/components/shared/pending-screen";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PendingScreen title={`Apólice ${id}`} screen="G4" crumbs={[{ label: "Carteira", href: "/gestor/carteira" }, { label: id }]} />;
}
