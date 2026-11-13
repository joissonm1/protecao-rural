import { Suspense } from "react";
import { PaymentsScreen } from "@/features/payments/payments-screen";

export const metadata = { title: "Pagamentos" };

export default function Page() {
  return (
    <Suspense>
      <PaymentsScreen />
    </Suspense>
  );
}
