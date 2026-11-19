/** Base da API. Com MSW, os handlers respondem neste mesmo prefixo. */
export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";

/**
 * MSW ligado por defeito (dev e deploys), até haver API real: só `NEXT_PUBLIC_API_MOCKING=disabled`
 * o desliga. Não depende de variáveis no Vercel (decisão 39).
 */
export const MOCKING_ENABLED = process.env.NEXT_PUBLIC_API_MOCKING !== "disabled";

/**
 * Promessa resolvida quando o MSW está pronto (providers.tsx). O cliente da API espera por ela antes de
 * cada pedido, para a landing poder aparecer antes do worker arrancar (decisão 111). Sem mocks: já resolvida.
 */
let resolveMocks: () => void = () => {};
export const mocksReady: Promise<void> =
  MOCKING_ENABLED && typeof window !== "undefined" ? new Promise<void>((r) => (resolveMocks = r)) : Promise.resolve();
export const markMocksReady = () => resolveMocks();
