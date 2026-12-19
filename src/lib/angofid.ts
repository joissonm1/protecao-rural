import { AngoFind } from "@mrbody/angofind";

/**
 * Cliente AngoFind criado só quando é usado (decisão 153): o construtor falha sem ANGOFIND_API_KEY,
 * e criá-lo ao importar o módulo partia o `next build` da rota /api/agent/chat em quem não tem a chave.
 */
let client: AngoFind | undefined;

function getClient(): AngoFind {
  client ??= new AngoFind({ apiKey: process.env.ANGOFIND_API_KEY! });
  return client;
}

export const angofind = {
  getNif: (identifier: string) => getClient().getNif(identifier),
};
