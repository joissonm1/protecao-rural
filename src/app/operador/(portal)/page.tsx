import { Suspense } from "react";
import { ExceptionsScreen } from "@/features/exceptions/exceptions-screen";

export const metadata = { title: "Fila de excepções" };

export default function Page() {
  return (
    <Suspense>
      <ExceptionsScreen />
    </Suspense>
  );
}
