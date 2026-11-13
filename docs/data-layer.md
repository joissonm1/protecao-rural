# Camada de dados

## Peças
| Ficheiro | Faz |
|---|---|
| `src/types/api.ts` | Tipos do contrato. MANUAIS até ao OpenAPI v0.1 (16/11). |
| `src/types/index.ts` | Ponto único de importação (`@/types`). |
| `src/lib/api/schema.d.ts` | `paths` no formato do openapi-typescript. MANUAL até 16/11. |
| `src/lib/api/client.ts` | `api` (openapi-fetch) com Bearer token, `unwrap`, `ApiRequestError`. |
| `src/lib/api/query-keys.ts` | Chaves do TanStack Query por recurso. |
| `src/lib/api/hooks/*.ts` | Um hook por rota: `auth`, `admin`, `ops`, `demo`. |
| `src/lib/api/index.ts` | Ponto único de importação dos hooks (`@/lib/api`). |
| `src/mocks/constants.ts` | Época, relógio, prefixos e limiares do seed. |
| `src/mocks/data.ts` | Dados fictícios copiados das telas. |
| `src/mocks/handlers.ts` | Handlers MSW para cada rota de `schema.d.ts`. |
| `src/app/providers.tsx` | `QueryClientProvider` e arranque do MSW. |

## Regras
- Nas telas, usar só os hooks de `@/lib/api`. Nunca chamar `fetch` nem `api` directamente.
- Para uma rota nova: tipo em `src/types/api.ts` → entrada em `schema.d.ts` → handler MSW → hook → chave em `query-keys.ts`.
- Nas mutações, invalidar pela raiz do recurso (`qk.claims.all`).

## Rotas só do mock
- `GET /admin/sources/comparison` (G7, valores ilustrativos): pedir à API ou tirar o gráfico.

## MSW
- O MSW arranca por defeito, em dev e em deploys (ex.: Vercel), enquanto não houver API real. `NEXT_PUBLIC_API_MOCKING=disabled` desliga-o (decisão 39).
- O worker está em `public/mockServiceWorker.js`. Para o recriar: `npx msw init public --save`.
- Para usar a API real em dev: `NEXT_PUBLIC_API_MOCKING=disabled` e `NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1`.
- Login de demonstração (palavra-passe `demo`):
  - Gestor: `marta.ngola@nossa.demo`
  - Operador: `paulo.kiala@nossa.demo`

## Trocar pelo OpenAPI real (16/11)
1. Arrancar a API e confirmar `GET /openapi.json`.
2. Gerar os tipos: `npm run api:types` (escreve `src/lib/api/schema.d.ts`).
3. Em `src/types/api.ts`, trocar cada interface por um alias:
   `export type Claim = components["schemas"]["ClaimDto"];`
4. Correr `npm run typecheck`. Corrigir só hooks e handlers, nunca as telas.
5. Comparar os handlers MSW com o contrato e acertar nomes de campos.
6. Quando a API cobrir tudo, desligar o MSW em `.env.development`.

## Formatos da API
- Prefixo `/api/v1`, JSON, `Authorization: Bearer <token>`.
- Erros: `{ "code": "...", "message": "...", "rule": "RN-xx" }`.
- Dinheiro em Kz inteiros. Datas em UTC.
