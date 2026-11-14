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
