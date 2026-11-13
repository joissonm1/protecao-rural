/** Modo demonstração (G9). `NEXT_PUBLIC_DEMO_MODE=false` esconde o menu e a rota; a API decide com DEMO_MODE. */
export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE !== "false";
