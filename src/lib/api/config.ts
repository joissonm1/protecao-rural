/** Base do contrato da API no front (as rotas de `schema.d.ts`). */
export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";

/**
 * Backend real (../protecao-rural-backend), na mesma origem através do rewrite `/backend` do Next
 * (next.config.ts → BACKEND_URL). Assim funciona também noutro aparelho da rede, sem CORS.
 */
export const BACKEND_BASE = process.env.NEXT_PUBLIC_BACKEND_BASE ?? "/backend/api/v1";

/**
 * MSW (dados fictícios) só com `NEXT_PUBLIC_API_MOCKING=enabled`. Por defeito a web fala com o backend real
 * (fim do protótipo com mocks, 06/12; revê a decisão 39).
 */
export const MOCKING_ENABLED = process.env.NEXT_PUBLIC_API_MOCKING === "enabled";

/**
 * Promessa resolvida quando o MSW está pronto (providers.tsx). O cliente da API espera por ela antes de
 * cada pedido, para a landing poder aparecer antes do worker arrancar (decisão 111). Sem mocks: já resolvida.
 */
let resolveMocks: () => void = () => {};
export const mocksReady: Promise<void> =
  MOCKING_ENABLED && typeof window !== "undefined" ? new Promise<void>((r) => (resolveMocks = r)) : Promise.resolve();
export const markMocksReady = () => resolveMocks();
