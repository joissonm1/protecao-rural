# Plano da parte do Victor (cliente web, app Expo, USSD)

Ramo: `feat/victor`. Fonte de verdade do produto e do design: `docs/skills/protecao-rural-design.md` (skill) e `design/screens/C*.dc.html`, `USSD-Simulador.dc.html`, `C-Estados.dc.html`, `C-Web-Desktop.dc.html`.
Contexto da conversa de design (Claude web, "Ideia de projeto de grupo"): resumo em `docs/victor/contexto.md`.

## Âmbito
| Código | Ecrã | Web (Next) | App (Expo) | API |
|---|---|---|---|---|
| C1 | Entrar/registar + OTP | `/cliente/entrar`, `/cliente/codigo` | `(entrada)/entrar`, `(entrada)/codigo` | `POST /auth/register`, `POST /auth/otp/request`, `POST /auth/otp/verify` |
| C2 | Lavra (mapa) | `/lavra` | `(entrada)/lavra` | `GET /farms/regions`, `POST /farms`, `GET /farms` |
| C3 | Simular | `/simular` | `(tabs)/inicio/simular` | `GET /products/active`, `POST /quotes`, `GET /quotes/{id}` |
| C4 | Condições + pagamento | `/adesao/[quoteId]` | `(tabs)/inicio/adesao/[quoteId]` | `GET /terms/current`, `POST /quotes/{id}/accept` (→ apólice PENDENTE_PAGAMENTO), `POST /policies/{id}/premium-payment` |
| C4b | Apólice emitida | `/adesao/[quoteId]/emitida` | `.../emitida` | — |
| C5 | Apólice + PDF | `/apolices`, `/apolices/[id]`, `/apolices/[id]/imprimir` | `(tabs)/apolice` | `GET /policies`, `GET /policies/{id}` |
| C6 | Chuva | `/chuva/[policyId]` | `(tabs)/apolice/chuva` | `GET /policies/{id}/index` |
| C7 | Avisos | `/notificacoes` | `(tabs)/avisos` | `GET /notifications`, `POST /notifications/read`, `GET /policies/{id}/claims` |
| C8 | Reclamação | `/reclamacao` | `(tabs)/avisos/reclamacao` | `POST /complaints` |
| Início | Resumo desktop | `/cliente` | — | combina C5–C7 |
| USSD | Simulador | `/ussd` | ecrã "USSD" no menu de demo | `POST /ussd/session` (texto `CON`/`END`), `GET /sms/inbox?phone=` |
| Demo | Fase do relógio | faixa SIMULADO | idem | `GET/POST /demo/client-clock` (só mock) |

## Arquitectura
- **Contrato:** `src/types/cliente.ts` (exportado em `@/types`). Puro TS, sem imports de Next/React/DOM.
- **Backend fictício único:** `src/mocks/cliente/` em TS puro (sem `msw`, sem DOM): estado em memória, relógio da demo, regras RN, motor USSD e caixa de SMS. Duas fachadas:
  - web: `src/mocks/handlers-cliente.ts` (MSW), juntado em `src/mocks/handlers.ts`;
  - app: `mobile/src/api/mock-transport.ts` (intercepta o `fetch` do cliente da app quando `EXPO_PUBLIC_API_MOCKING=enabled`).
  Assim a lógica dos mocks é uma só e trocar para a API real é mudar uma variável de ambiente.
- **Web:** hooks em `src/lib/api/hooks/cliente.ts` e `ussd.ts`, chaves em `query-keys.ts`, rotas em `schema.d.ts`. Telas em `src/app/(cliente)/…` e `src/features/cliente/…`, `src/app/ussd/` e `src/features/ussd/`.
- **App:** `mobile/` (Expo SDK estável, Expo Router, TS). Lê `src/types`, `src/mocks/cliente`, `src/components/domain/payout.ts`, `src/lib/format.ts` e `src/lib/tokens.ts` via alias `@shared/*` → `../src/*` (metro `watchFolders`). Fora do `tsconfig`, `eslint` e `vitest` da web.
- **Tokens partilhados:** `src/lib/tokens.ts` espelha o `@theme` de `globals.css` para a app (único sítio com hex fora do CSS).

## Regras para os subagentes
1. Copiar os textos das telas `.dc.html`. Ortografia da equipa ("activa", "protecção").
2. Dados sempre da API/mock. Nada de números do produto escritos nas telas (T, E, prémio, datas, prefixos vêm do mock/constants).
3. Durante a época nunca dizer "vai receber"; só depois da avaliação (skill §4).
4. Estados com ícone + palavra. Toque ≥ 48 px no cliente. Corpo ≥ 16 px. Foco visível.
5. Sem `fetch` nas telas: só hooks. Erros `{ code, message, rule }` → mensagem humana (cliente não vê RN-xx no ecrã principal; mostrar só em "detalhes").
6. Segurança: nenhum segredo no repo; OTP nunca devolvido pela API (só aparece na caixa de SMS simulada); 3 tentativas de OTP, reenvio após 60 s, expira em 5 min; documento sempre mascarado; token da app em `expo-secure-store`; sessão 30 min sem actividade; rotas do cliente protegidas no middleware (perfil `C`).
7. Licenças: só MIT/BSD/Apache/ISC. **Não usar `react-leaflet`** (licença Hippocratic). Usar `leaflet` (BSD-2) directo, com atribuição do OpenStreetMap visível.
8. Antes de dar por feito: `npm run typecheck && npm run lint && npm test` (web) e `npx tsc --noEmit` + `npx expo-doctor` (app).
9. Decisões novas: acrescentar linha em `docs/decisoes.md` (continuar a numeração).

## Fases
1. **Fundação** (mock backend, MSW, hooks, sessão C, middleware, tokens, testes) — 1 agente.
2. **Em paralelo:** web cliente C1–C8 + estados + desktop · simulador USSD · app Expo — 3 agentes.
3. **QA e segurança:** typecheck/lint/testes/build, revisão de segurança, acessibilidade, checklist de desclassificação, capturas — 1 agente, depois correcções.
