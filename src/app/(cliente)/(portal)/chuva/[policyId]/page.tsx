import type { Metadata } from "next";
import { ChuvaScreen } from "@/features/cliente/chuva/chuva-screen";

export const metadata: Metadata = { title: "Chuva na minha zona" };

export default async function Page({ params }: { params: Promise<{ policyId: string }> }) {
  const { policyId } = await params;
  return <ChuvaScreen policyId={decodeURIComponent(policyId)} />;
}
