import type { Metadata } from "next";
import { LandingPage } from "@/features/landing/landing-page";

export const metadata: Metadata = {
  title: { absolute: "NOSSA · Protecção Rural: seguro paramétrico de seca (protótipo)" },
  description:
    "Protótipo de seguro paramétrico de seca para o milho, a batata-doce e o feijão do Cuanza Sul: a chuva é medida na estação do INAMET mais próxima e comparada com a chuva normal; se faltar, o pagamento é calculado sem peritagem.",
  openGraph: {
    title: "NOSSA · Protecção Rural",
    description: "Protótipo do Hackathon NOSSA Seguros · ITEL 2026.",
    images: ["/landing/massango-campo.jpg"],
    locale: "pt_AO",
    type: "website",
  },
};

/** Landing pública (SPEC §5). */
export default function Home() {
  return <LandingPage />;
}
