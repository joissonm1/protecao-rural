import type * as React from "react";
import { AppShell } from "@/components/shared";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <AppShell role="G">{children}</AppShell>;
}
