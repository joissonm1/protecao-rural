import type { Metadata } from "next";
import { LegalDoc } from "@/features/landing/legal-doc";
import { LegalBlocks, legalSections } from "@/features/landing/legal-blocks";
import { reembolso as doc } from "@/lib/legal/docs";

export const metadata: Metadata = { title: doc.title, description: doc.description };

/** Política de reembolso (decisão 117). Regras RN-05, RN-21, RN-24 e RN-71 do doc 02 do backend. Texto em src/lib/legal/docs.ts (decisão 132). */
export default function ReembolsoPage() {
  return <LegalDoc title={doc.title} intro={<LegalBlocks blocks={doc.intro} />} sections={legalSections(doc)} />;
}
