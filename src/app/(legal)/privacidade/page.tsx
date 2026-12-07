import type { Metadata } from "next";
import { LegalDoc } from "@/features/landing/legal-doc";
import { LegalBlocks, legalSections } from "@/features/landing/legal-blocks";
import { privacidade as doc } from "@/lib/legal/docs";

export const metadata: Metadata = { title: doc.title, description: doc.description };

/** Política de Privacidade (decisão 117). Lei n.º 22/11, de 17 de Junho (Protecção de Dados Pessoais, Angola). Texto em src/lib/legal/docs.ts (decisão 132). */
export default function PrivacidadePage() {
  return <LegalDoc title={doc.title} intro={<LegalBlocks blocks={doc.intro} />} sections={legalSections(doc)} />;
}
