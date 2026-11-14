/** Base da API. Com MSW, os handlers respondem neste mesmo prefixo. */
export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";

/**
 * MSW ligado por defeito (dev e deploys), até haver API real: só `NEXT_PUBLIC_API_MOCKING=disabled`
 * o desliga. Não depende de variáveis no Vercel (decisão 39).
 */
export const MOCKING_ENABLED = process.env.NEXT_PUBLIC_API_MOCKING !== "disabled";
