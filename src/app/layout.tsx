import type { Metadata } from "next";
// Fontes locais (sem Google Fonts em runtime nem no build): o protótipo tem de correr sem Internet.
import "@fontsource-variable/inter";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: { default: "NOSSA · Protecção Rural", template: "%s · Protecção Rural" },
  description: "Portal interno do seguro paramétrico de seca para o massango do Cunene (protótipo).",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-AO">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
