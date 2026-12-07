import type { Metadata } from "next";
import { LegalDoc } from "@/features/landing/legal-doc";
import { LegalBlocks, legalSections } from "@/features/landing/legal-blocks";
import { termos as doc } from "@/lib/legal/docs";

export const metadata: Metadata = { title: doc.title, description: doc.description };

/** Termos e condições (decisão 117). Regras do produto: doc 02 do backend (RN-xx). Texto em src/lib/legal/docs.ts (decisão 132). */
export default function TermosPage() {
  return <LegalDoc title={doc.title} intro={<LegalBlocks blocks={doc.intro} />} sections={legalSections(doc)} />;
}
