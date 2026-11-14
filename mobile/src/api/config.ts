/**
 * Configuração pública da app. Variáveis EXPO_PUBLIC_* vão para o bundle: nunca pôr segredos.
 * Ver mobile/.env.example.
 */
export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000/api/v1").replace(/\/$/, "");

/** "enabled" (padrão) = backend fictício dentro da app; qualquer outro valor = API real. */
export const API_MOCKING = (process.env.EXPO_PUBLIC_API_MOCKING ?? "enabled") === "enabled";

/** Sessão do cliente expira após 30 min sem actividade (plano, regra 6). */
export const SESSION_IDLE_MS = 30 * 60 * 1000;
