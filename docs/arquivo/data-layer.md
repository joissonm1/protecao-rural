# Camada de dados

## Peças
| Ficheiro | Faz |
|---|---|
| `src/types/api.ts` | Tipos do contrato. MANUAIS até ao OpenAPI v0.1 (16/11). |
| `src/types/index.ts` | Ponto único de importação (`@/types`). |
| `src/lib/api/schema.d.ts` | `paths` no formato do openapi-typescript. MANUAL até 16/11. |
| `src/lib/api/client.ts` | `api` (openapi-fetch) com Bearer token, `unwrap`, `ApiRequestError`. |
| `src/lib/api/query-keys.ts` | Chaves do TanStack Query por recurso. |
| `src/lib/api/hooks/*.ts` | Um hook por rota: `auth`, `admin`, `ops`, `demo`, `cliente`, `ussd`. |
| `src/lib/api/index.ts` | Ponto único de importação dos hooks (`@/lib/api`). |
| `src/mocks/constants.ts` | Época, relógio, prefixos e limiares do seed. |
| `src/mocks/data.ts` | Dados fictícios copiados das telas. |
| `src/mocks/handlers.ts` | Handlers MSW para cada rota de `schema.d.ts` (os do cliente vêm de `handlers-cliente.ts`). |
| `src/mocks/cliente/` | Backend fictício do cliente, USSD e SMS, em TS puro (web e app). |
| `src/app/providers.tsx` | `QueryClientProvider` e arranque do MSW. |

## Regras
- Nas telas, usar só os hooks de `@/lib/api`. Nunca chamar `fetch` nem `api` directamente.
- Para uma rota nova: tipo em `src/types/api.ts` → entrada em `schema.d.ts` → handler MSW → hook → chave em `query-keys.ts`.
- Nas mutações, invalidar pela raiz do recurso (`qk.claims.all`).

## Rotas só do mock
- `GET/POST /demo/product` (G9, produto A ou B): pedir ao Paulo se a API a quiser (decisão 100).
- `GET /admin/sources/comparison` (G7, valores ilustrativos): pedir à API ou tirar o gráfico.
- `GET /sms/inbox?phone=` e `GET/POST /demo/client-clock` (cliente, ver abaixo).

## Cliente e USSD
- **Contrato:** `src/types/cliente.ts` (em `@/types`). Erros `ClientApiError` = `{ code, message, rule }` + `policyId` / `attemptsLeft` / `retryInSec`.
- **Backend fictício único:** `src/mocks/cliente/` em TS puro (sem MSW, DOM, React nem Next). `clientBackend` (instância) e `createClientBackend({ now })` (testes). Cada rota é uma função que devolve `{ status, body }` (USSD: `contentType: "text/plain"`).
  - Web: `src/mocks/handlers-cliente.ts` (MSW) junta-se no fim de `handlers` em `src/mocks/handlers.ts`.
  - App Expo: o transporte de mock chama as mesmas funções (`clientBackend.createQuote(token, body)`…). Lê `src/mocks/cliente`, `src/types`, `src/lib/format.ts`, `src/components/domain/payout.ts` e `src/lib/tokens.ts`.
- **Rotas** (prefixo `/api/v1`; `Bearer` obrigatório excepto onde diz "público"):
  - C1 (público): `POST /auth/register`, `POST /auth/otp/request`, `POST /auth/otp/verify` → `FarmerSession`.
  - C2: `GET /farms/regions` (público), `GET /farms`, `POST /farms`.
  - C3: `GET /products/active` (público), `POST /quotes`, `GET /quotes/{id}`.
  - C4: `GET /terms/current` (público), `POST /quotes/{id}/accept` (→ apólice `PENDENTE_PAGAMENTO`), `POST /policies/{id}/premium-payment`.
  - C5–C7: `GET /policies`, `GET /policies/{id}`, `GET /policies/{id}/index`, `GET /policies/{id}/claims`, `GET /notifications`, `POST /notifications/read`.
  - C8: `POST /complaints`.
  - USSD (público): `POST /ussd/session` responde texto `CON …`/`END …` (hook com `parseAs: "text"`).
- **Só mock:** `GET /sms/inbox?phone=` (caixa de SMS simulada; o código OTP aparece SÓ aqui) e `GET/POST /demo/client-clock` (`{ phase }` ou `{ date }`). Relógio próprio do cliente, com 3 fases: Adesão 15/10/2018 (por defeito), Época 10/02/2019, Resultado 02/04/2019. Mudar de fase muda chuva, sinistro, avisos e SMS.
- **Carteira que falha:** número a terminar em `000` → pagamento do prémio `FALHADO` (200), apólice continua por pagar (decisão 43).
- **Seed:** Dona Ndapandula Shikongo, `923456123`, lavra em Ombadja 1,5 ha, apólice `NS-PAR-2018-000123` activa; no Resultado recebe 91 760 Kz, ref. `P-77812`. Um número novo faz o registo do zero.
- **Hooks:** `src/lib/api/hooks/cliente.ts` e `ussd.ts`; chaves em `qk.cliente.*` e `qk.ussd.*`.

## MSW
- O MSW arranca por defeito, em dev e em deploys (ex.: Vercel), enquanto não houver API real. `NEXT_PUBLIC_API_MOCKING=disabled` desliga-o (decisão 39).
- A landing (`/`) aparece antes de o MSW arrancar: o cliente da API espera por `mocksReady` (`src/lib/api/config.ts`) antes de cada pedido. As outras rotas continuam à espera do MSW em `providers.tsx` (decisão 111).
- React Query Devtools só com `NEXT_PUBLIC_QUERY_DEVTOOLS=true` em desenvolvimento.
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
