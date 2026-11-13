import { PendingScreen } from "@/components/shared/pending-screen";

export const metadata = { title: "Painel da carteira" };

export default function Page() {
  return <PendingScreen title="Painel da carteira" screen="G2" crumbs={[{ label: "Campanha 2018/19 (repetição)" }]} />;
}
