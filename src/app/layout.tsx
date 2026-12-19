import type { Metadata } from "next";
// Fontes locais (sem Google Fonts em runtime nem no build): o protótipo tem de correr sem Internet.
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/atkinson-hyperlegible-next";
import "./globals.css";
import { Providers } from "./providers";
import { CookieNotice } from "@/components/shared/cookie-notice";

export const metadata: Metadata = {
  title: { default: "NOSSA · Protecção Rural", template: "%s · Protecção Rural" },
  description: "Protótipo do Hackathon NOSSA Seguros · ITEL 2026: seguro agrícola paramétrico (não é um site oficial da NOSSA Seguros).",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-AO">
      <body>
        <Providers>{children}</Providers>
        <CookieNotice />
      </body>
    </html>
  );
}
