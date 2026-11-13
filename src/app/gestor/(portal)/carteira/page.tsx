import { Suspense } from "react";
import { PortfolioScreen } from "@/features/portfolio/portfolio-screen";

export const metadata = { title: "Carteira" };

export default function Page() {
  return (
    <Suspense>
      <PortfolioScreen />
    </Suspense>
  );
}
