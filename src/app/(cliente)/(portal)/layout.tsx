import type * as React from "react";
import { ClientShell } from "@/features/cliente/shared";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ClientShell>{children}</ClientShell>;
}
