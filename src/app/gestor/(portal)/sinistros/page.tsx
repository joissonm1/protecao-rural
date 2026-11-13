import { Suspense } from "react";
import { ClaimsScreen } from "@/features/claims/claims-screen";

export const metadata = { title: "Sinistros" };

export default function Page() {
  return (
    <Suspense>
      <ClaimsScreen />
    </Suspense>
  );
}
