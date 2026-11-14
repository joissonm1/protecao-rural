import path from "node:path";
import type { NextConfig } from "next";

/**
 * Cabeçalhos de segurança mínimos (revisão de QA/segurança, docs/victor/qa-seguranca.md).
 * Sem CSP estrita de propósito: o MSW (service worker), os mosaicos do OpenStreetMap (Leaflet) e o Next em dev
 * precisariam de excepções ainda não verificadas. Geolocalização só no próprio site ("Usar a minha localização", C2).
 */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "Permissions-Policy", value: "geolocation=(self), camera=(), microphone=(), payment=(), usb=()" },
];

const nextConfig: NextConfig = {
  // Raiz fixa no próprio projecto (QA A10): sem isto, um package-lock.json numa pasta acima do repo
  // (ex.: na pasta pessoal) faz o Next escolher essa pasta como raiz para o file tracing.
  outputFileTracingRoot: path.join(__dirname),
  // O indicador de dev no canto esquerdo tapava o cartão do utilizador na sidebar.
  devIndicators: { position: "bottom-right" },
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
