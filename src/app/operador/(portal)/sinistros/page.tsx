import { Suspense } from "react";
import { ClaimsScreen } from "@/features/claims/claims-screen";

export const metadata = { title: "Sinistros (leitura)" };

export default function Page() {
  return (
    <Suspense>
      <ClaimsScreen readOnly />
    </Suspense>
  );
}
