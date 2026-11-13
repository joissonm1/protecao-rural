import type * as React from "react";
import { EntryLayout } from "@/features/cliente/entrada/entry-layout";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <EntryLayout>{children}</EntryLayout>;
}
