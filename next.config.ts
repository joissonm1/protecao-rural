import path from "node:path";
import type { NextConfig } from "next";

/**
 * Cabeçalhos de segurança mínimos (revisão de QA/segurança, docs/arquivo/victor/qa-seguranca.md).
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
  // Sem o indicador "N" do Next em desenvolvimento (identidade NOSSA; decisão 112).
  devIndicators: false,
  poweredByHeader: false,
  // O browser só sabe se há gateway USSD; o endereço fica no servidor (decisão 172).
  env: { NEXT_PUBLIC_USSD_GATEWAY: process.env.USSD_GATEWAY_URL ? "enabled" : "" },
  // Backend real (../protecao-rural-backend) na mesma origem: o browser (computador ou telemóvel na rede)
  // pede /backend/api/v1/... e o Next encaminha para BACKEND_URL. Sem CORS e sem IP escrito no código.
  async rewrites() {
    const backend = (process.env.BACKEND_URL ?? "http://localhost:4000").replace(/\/$/, "");
    const rules = [{ source: "/backend/:path*", destination: `${backend}/:path*` }];
    // Gateway USSD da NOSSA (Express + Africa's Talking, decisão 172): o simulador /ussd fala com ele por aqui.
    const ussd = process.env.USSD_GATEWAY_URL?.replace(/\/$/, "");
    if (ussd) rules.push({ source: "/ussd-gw/:path*", destination: `${ussd}/:path*` });
    return rules;
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
