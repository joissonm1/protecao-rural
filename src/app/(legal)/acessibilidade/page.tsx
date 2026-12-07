import type { Metadata } from "next";
import { LegalDoc } from "@/features/landing/legal-doc";
import { LegalBlocks, legalSections } from "@/features/landing/legal-blocks";
import { acessibilidade as doc } from "@/lib/legal/docs";

export const metadata: Metadata = { title: doc.title, description: doc.description };

/** Declaração de acessibilidade (decisão 117). Texto em src/lib/legal/docs.ts (decisão 132). */
export default function AcessibilidadePage() {
  return <LegalDoc title={doc.title} intro={<LegalBlocks blocks={doc.intro} />} sections={legalSections(doc)} />;
}
