import type { Metadata } from "next";
import { LegalDoc } from "@/features/landing/legal-doc";
import { LegalBlocks, legalSections } from "@/features/landing/legal-blocks";
import { cookies as doc } from "@/lib/legal/docs";

export const metadata: Metadata = { title: doc.title, description: doc.description };

/** Cookies (decisão 117). Só armazenamento estritamente necessário: não precisa de consentimento prévio, mas é informado. Texto em src/lib/legal/docs.ts (decisão 132). */
export default function CookiesPage() {
  return <LegalDoc title={doc.title} intro={<LegalBlocks blocks={doc.intro} />} sections={legalSections(doc)} />;
}
