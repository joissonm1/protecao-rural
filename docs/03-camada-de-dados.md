# 03 · Camada de dados

Como os ecrãs obtêm e enviam dados. Substitui o antigo `data-layer.md` (arquivo), que descrevia os mocks como fonte.

## 1. Peças

| Ficheiro | Faz |
|---|---|
| `src/types/api.ts`, `src/types/cliente.ts` | Tipos do contrato do front, importados de `@/types`. Seguem os nomes do motor do backend (D-027) |
| `src/lib/api/schema.d.ts` | Mapa rota → resposta e parâmetros, no formato do openapi-typescript |
| `src/lib/api/client.ts` | `api` (openapi-fetch) com o token, `unwrap` e `ApiRequestError` |
| `src/lib/api/hooks/*.ts` | Um hook por rota (`admin`, `auth`, `cliente`, `demo`, `ops`, `ussd`), exportados por `@/lib/api` |
| `src/lib/api/query-keys.ts` | Chaves de cache do TanStack Query |
| `src/lib/api/gateway/` | Tradução do contrato do front para as rotas reais do backend (decisão 121) |
| `src/mocks/` | MSW e backend fictício em TypeScript, só para testes |

O OpenAPI do backend (`/docs-json`) não publica esquemas de resposta. Por isso os tipos continuam escritos à mão em `src/types`, e o teste de contrato (`npm run test:contract`) confirma-os contra a API publicada.

## 2. Gateway

| Ficheiro | Rotas |
|---|---|
| `index.ts` | Tabela método + rota → função; trata erros no formato `{ code, message, rule }` |
| `client.ts` | Agricultor: entrada, lavras (com contorno), cotações, adesão, apólices, avisos |
| `portal.ts` | Gestor e Operador: painel, carteira, sinistros, pagamentos, fontes, auditoria, estações |
| `product.ts` | G3: produto e versões |
| `outlook.ts` | Previsão até ao fim da época (RN-85) |
| `http.ts`, `util.ts` | Chamadas HTTP ao backend e conversões (`num`, `num0`, datas) |

O gateway é partilhado: a web usa-o no browser (pedidos para `/backend/*`) e a app importa-o como `@shared/lib/api/gateway`.

Em 20/12/2026 as **67 chamadas** do gateway existem todas na API de produção (80 rotas no `/docs-json`).

## 3. Regras

- Os ecrãs usam só hooks de `@/lib/api`. Nunca chamam `fetch` nem `api` directamente.
- Nenhum valor do produto é escrito no front: limites, capital, taxa, subsídio e direcção vêm da API.
- Erros da API: o agricultor vê `message`; o portal vê também `rule` (RN-xx).
- Nas mutações, invalidar a cache pela raiz do recurso.
- Dinheiro em Kz inteiros; o front não faz contas de dinheiro além da pré-visualização que segue a fórmula da API.
- Séries brutas do INAMET só pela API. O G2 usa os resumos já tratados por estação, em `src/data/datasets/{cuanza-sul,Icolo-e-Bengo}`, só no painel do Gestor (decisão 199, que repõe o que a 193 tinha retirado).

## 4. Acrescentar uma rota

1. Tipo da resposta em `src/types/api.ts` (ou `cliente.ts`).
2. Entrada em `src/lib/api/schema.d.ts`.
3. Função no gateway (`portal.ts` ou `client.ts`) e linha na tabela de `index.ts`.
4. Chave em `query-keys.ts` e hook em `hooks/`.
5. Teste do gateway com um `be.get` falso (exemplo: `station-precipitation.test.ts`).
6. Se a rota ainda não existe no backend, o ecrã mostra um estado «indisponível» em vez de dados inventados.

## 5. Mocks

Os mocks MSW e o backend fictício em `src/mocks/cliente/` servem **só para testes** (`NEXT_PUBLIC_API_MOCKING=enabled`). O site publicado e a app falam sempre com a API real. Os dados fictícios estão sempre marcados como demonstração.
