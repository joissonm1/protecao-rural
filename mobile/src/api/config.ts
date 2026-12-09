/**
 * Configuração pública da app. Variáveis EXPO_PUBLIC_* vão para o bundle: nunca pôr segredos.
 * Ver mobile/.env.example.
 */
export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000/api/v1").replace(/\/$/, "");

/** Backend real por defeito; só "enabled" liga o backend fictício dentro da app (dados de demonstração). */
export const API_MOCKING = process.env.EXPO_PUBLIC_API_MOCKING === "enabled";

/** Site público com as páginas legais (privacidade, termos, cookies). Por defeito, o mesmo servidor da API. */
export const SITE_URL = (process.env.EXPO_PUBLIC_SITE_URL ?? API_URL.replace(/\/api\/v1$/, "")).replace(/\/$/, "");

/** Sessão do cliente expira após 30 min sem actividade (plano, regra 6). */
export const SESSION_IDLE_MS = 30 * 60 * 1000;
