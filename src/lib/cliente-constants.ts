/**
 * Constantes do canal do cliente usadas pelas telas (web e app) E pelo backend fictício.
 * Ficam fora de `src/mocks` para as telas não puxarem o seed nem o backend fictício para o bundle de produção
 * (o mock só entra pelo `import()` dinâmico de `providers.tsx`). TS puro, sem imports: a app Expo lê-o via `@shared/lib/cliente-constants`.
 */

/** Limite de caracteres de um ecrã USSD. */
export const USSD_MAX_CHARS = 160;
/** Duração máxima de uma sessão USSD (180 s). */
export const USSD_SESSION_MS = 180_000;
/** Código do serviço (ilustrativo). */
export const USSD_SERVICE_CODE = "*123#";

/**
 * Telefone da persona da demonstração (Dona Ndapandula, decisão 38). Só um número de exemplo para os
 * simuladores; os dados dela vivem apenas no backend fictício.
 */
export const DEMO_CLIENT_PHONE = "923456123";

/**
 * Conta de demonstração que o seed do backend real cria (Dona Ndapandula (Demo Fictício), +244900000003;
 * `prisma/seed.ts`). Os simuladores USSD usam-na com a API real (decisão 157); o 923456123 só existe nos mocks.
 */
export const BACKEND_DEMO_PHONE = "900000003";

/**
 * Contas da demonstração (decisão 97): uma por parte do percurso, para não ter de registar um número novo.
 * Só telefones e o que cada uma mostra; os dados vivem no backend fictício (`src/mocks/cliente/state.ts`).
 */
export const DEMO_ACCOUNTS: readonly { phone: string; name: string; shows: string }[] = [
  { phone: DEMO_CLIENT_PHONE, name: "Ndapandula", shows: "apólice activa, chuva e resultado" },
  { phone: "923456124", name: "Tchiwana", shows: "lavra sem apólice: simular e pagar" },
  { phone: "923456125", name: "Kalunga", shows: "conta sem lavra: marcar no mapa" },
  { phone: "923456126", name: "Ndeshi", shows: "pagamento por fazer" },
  { phone: "923456127", name: "Shipanga", shows: "duas apólices e uma lavra livre" },
];
