import { Suspense } from "react";
import { AuditScreen } from "@/features/audit/audit-screen";

export const metadata = { title: "Auditoria" };

export default function Page() {
  return (
    <Suspense>
      <AuditScreen />
    </Suspense>
  );
}
