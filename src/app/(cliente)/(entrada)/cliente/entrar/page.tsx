import { Suspense } from "react";
import type { Metadata } from "next";
import { RegisterForm } from "@/features/cliente/entrada/register-form";

export const metadata: Metadata = { title: "Entrar ou registar" };

export default function Page() {
  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  );
}
