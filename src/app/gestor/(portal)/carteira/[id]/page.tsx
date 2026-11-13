import { PolicyDetailScreen } from "@/features/portfolio/policy-detail-screen";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PolicyDetailScreen id={id} />;
}
