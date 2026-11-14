import { Suspense } from "react";
import type { Metadata } from "next";
import { OtpForm } from "@/features/cliente/entrada/otp-form";

export const metadata: Metadata = { title: "Confirmar telefone" };

export default function Page() {
  return (
    <Suspense>
      <OtpForm />
    </Suspense>
  );
}
