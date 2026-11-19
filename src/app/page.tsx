import type { Metadata } from "next";
import { LandingPage } from "@/features/landing/landing-page";

export const metadata: Metadata = {
  title: { absolute: "NOSSA · Protecção Rural — seguro de seca que paga sozinho" },
  description:
    "Seguro paramétrico de seca para o massango do Cunene: medimos a chuva por satélite e, se faltar, o pagamento chega ao telemóvel. Sem peritagem.",
  openGraph: {
    title: "NOSSA · Protecção Rural",
    description: "Quando a chuva falha, o seguro paga sozinho.",
    images: ["/landing/hero.jpg"],
    locale: "pt_AO",
    type: "website",
  },
};

/** Landing pública (SPEC §5). */
export default function Home() {
  return <LandingPage />;
}
