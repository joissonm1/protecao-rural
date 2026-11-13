import { ClaimDetailScreen } from "@/features/claims/claim-detail-screen";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ClaimDetailScreen id={id} readOnly />;
}
