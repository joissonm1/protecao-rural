import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // O indicador de dev no canto esquerdo tapava o cartão do utilizador na sidebar.
  devIndicators: { position: "bottom-right" },
};

export default nextConfig;
