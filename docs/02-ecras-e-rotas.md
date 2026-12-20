# 02 · Ecrãs e rotas

Cada ecrã tem um código (C = cliente, G = Gestor, O = Operador) usado no código, nas decisões e na SPEC. A coluna «API» mostra as rotas do **contrato do front** (`src/lib/api/schema.d.ts`). O gateway traduz cada uma para as rotas do backend (ver [03](03-camada-de-dados.md)).

## 1. Público (sem sessão)

| Rota web | Ecrã | API |
|---|---|---|
| `/` | Landing: promessa, entradas (criar conta, entrar, `*123#`, portal da equipa), como funciona, protecções, confiança, app e USSD, perguntas, assistente | `GET /catalog/products`, `GET /products/active` |
| `/verificar` | Verificador público de recibos (RN-96) | `POST /public/verify-receipt` |
| `/ussd` | Simulador do `*123#` com caixa de SMS | `POST /ussd/session`, `GET /sms/inbox` |
| `/privacidade`, `/termos`, `/reembolso`, `/cookies`, `/acessibilidade` | Páginas legais | — |

## 2. Agricultor (perfil C)

Web e app têm o mesmo percurso. A app tem ainda boas-vindas, perfil, contactar, assistente e Face ID.

| Código | Web | App | O que faz | API |
|---|---|---|---|---|
| C1 | `/cliente/entrar`, `/cliente/codigo` | `entrar`, `codigo` | Criar conta ou entrar com o telefone e um código por SMS (simulado) | `POST /auth/register`, `POST /auth/otp/request`, `POST /auth/otp/verify` |
| C2 | `/lavra` | `lavra`, `inicio/lavras` | Marcar a lavra no mapa (um ponto ou o contorno desenhado), ver as zonas com seguro (20 km de cada estação) | `GET /farms/regions`, `GET /farms/crops`, `GET /farms`, `POST /farms` |
| C3 | `/simular` | `inicio/simular` | Escolher cultura, época e capital; ver o prémio e quanto recebe em cada caso | `GET /products/active`, `POST /quotes`, `GET /quotes/{id}` |
| C4 | `/adesao/[quoteId]`, `…/emitida` | `inicio/adesao/[quoteId]` | Aceitar as condições e o risco de base (RN-20), pagar o prémio (simulado), apólice emitida | `GET /terms/current`, `POST /quotes/{id}/accept`, `POST /policies/{id}/premium-payment` |
| C5 | `/apolices`, `/apolices/[id]`, `…/imprimir` | `apolice` | Apólice, certificado de uma página e PDF oficial | `GET /policies`, `GET /policies/{id}`, `GET /policies/{id}/explanation` |
| C6 | `/chuva/[policyId]` | `apolice/chuva` | Chuva até hoje face ao limite e bloco «Previsão» | `GET /policies/{id}/index`, `GET /policies/{id}/rain-outlook` |
| — | `/cliente` | `inicio` | Início: estado da apólice, chuva, previsão, novidades | `GET /policies`, `GET /announcements` |
| C7 | `/notificacoes` | `avisos`, `avisos/pagamentos` | Avisos, decisão, pagamento e recibo verificável | `GET /notifications`, `POST /notifications/read`, `GET /policies/{id}/claims` |
| C8 | `/reclamacao` | `avisos/reclamacao` | Reclamação ligada à apólice | `POST /complaints` |
| — | cabeçalho | `inicio/nome` | Corrigir o nome | `PATCH /me` |

## 3. Gestor (perfil G, `/gestor/*`)

| Código | Rota | O que faz | API |
|---|---|---|---|
| G1 | `/entrar` | Login comum do Gestor e do Operador | `POST /auth/login` |
| G2 | `/gestor` | Painel: apólices activas, exposição, sinistros, pagamentos, reserva com a previsão, alertas, mapa e histórico de precipitação das estações | `GET /admin/dashboard`, `GET /admin/portfolio/rain-outlook`, `GET /admin/stations/precipitation` |
| G3 | `/gestor/produto` | Produto e versões: 8 parâmetros do INAMET, zona, direcção do risco, limites, preço; publicar cria uma versão imutável (RN-23) | `GET /admin/products`, `GET /admin/products/{id}`, `POST …/versions`, `PUT …/versions/{v}`, `POST …/publish` |
| G4 | `/gestor/carteira`, `/[id]` | Apólices com lavra, estação, capital, prémio, estado, uso do solo e perfil de risco. Separadores por estado com contagens, filtros por produto e província, pesquisa pela API e detalhe numa gaveta (decisão 200) | `GET /admin/policies`, `GET /admin/policies/{id}`, `GET /admin/land-use`, `GET /admin/farm-profile`, `GET /admin/policies/{id}/rain-outlook`, `GET /admin/policies/summary` |
| G10 | `/gestor/carteira/stress` | Carteira em stress por província | `GET /admin/portfolio/stress` |
| G5 | `/gestor/sinistros`, `/[id]` | Sinistros com frase simples e «Ver cálculo», evidência das fontes, quadrantes, segunda opinião, recibo | `GET /admin/claims`, `GET /admin/claims/{id}`, `GET /admin/quadrants`, `GET /admin/second-opinion/flags` |
| G6 | `/gestor/pagamentos` | Indemnizações e adiantamentos, repetir pagamentos falhados, tarefas automáticas | `GET /admin/payments`, `POST /admin/payments/{id}/retry`, `GET /admin/jobs`, `POST /admin/jobs/{code}/run` |
| G7 | `/gestor/fontes` | Hierarquia e comparação das fontes, observações com versão e hash, modelo de previsão | `GET /admin/sources`, `GET /admin/sources/hierarchy`, `GET /admin/sources/comparison`, `GET /admin/observations`, `POST /admin/observations/ingest`, `GET /admin/indicators`, `GET /admin/sources/rain-outlook` |
| G8 | `/gestor/auditoria` | Registo de auditoria e verificação da cadeia de hashes | `GET /admin/audit`, `GET /admin/audit/verify` |
| G9 | `/gestor/demo` | Demonstração: repetir uma época com activação (2016/17), sem activação (1999/00) ou com risco de base que vai ao Operador (2013/14), simular falhas de dados, repor | `/demo/*`, `POST /admin/evaluations/run` |
| G11 | `/gestor/novidades` | Novidades mostradas ao agricultor | `GET/POST/PATCH/DELETE /admin/announcements` |
| — | `/gestor/pedidos`, `/[id]` | Pedidos de apólice da cooperativa (chamada directa, fora do gateway) | `GET/PATCH /policy-requests`, `GET /policy-requests/{id}` |
| — | `/gestor/chat` | Assistente interno, só leitura; a rota do servidor Next (`/api/assistent`) confirma a sessão no backend | `GET /me` |

## 4. Operador (perfil O, `/operador/*`)

| Código | Rota | O que faz | API |
|---|---|---|---|
| O1 | `/operador` | Fila de excepções: conflito entre fontes, dados insuficientes, casos assinalados pela segunda opinião, risco de base | `GET /ops/exceptions` |
| O2 | `/operador/casos/[id]` | Caso com a evidência, a diferença face a δ, a previsão e a decisão (aprovar, recusar, aguardar), com justificação obrigatória e, nas reclamações e no risco de base, resposta ao agricultor (RN-83). Não altera valores (RN-82) | `GET /ops/exceptions/{id}`, `POST /ops/exceptions/{id}/decision` |
| — | `/operador/sinistros`, `/[id]` | Sinistros em modo leitura | `GET /admin/claims`, `GET /admin/claims/{id}` |

## 5. Navegação entre áreas

| De | Para a página inicial |
|---|---|
| Entrada do agricultor, login da equipa, USSD | Botão «Página inicial» |
| Área do agricultor | Botão «Site» no cabeçalho |
| Portal do Gestor e do Operador | «Página inicial do site» no menu lateral |
| `/verificar`, páginas legais | «Voltar ao site» |

## 6. As 10 demonstrações obrigatórias no front

| # | Demonstração | Onde se mostra |
|---|---|---|
| 1 | Registar um cliente fictício e a localização | C1 e C2 (web, app ou `*123#`) |
| 2 | Simular cobertura, prémio e indemnização | C3 |
| 3 | Aceitar as condições e pagar o prémio | C4 |
| 4 | Emitir e consultar a apólice | C5, G4 |
| 5 | Receber um dado climático externo | G7 (ingestão e observações) |
| 6 | Cenário sem e com activação | G9 (2016/17 com seca, 1999/00 sem, 2013/14 com risco de base para o Operador) |
| 7 | Calcular a indemnização | G5 e C7 (frase simples e «Ver cálculo») |
| 8 | Simular o pagamento e notificar | G6, C7, caixa de SMS do `/ussd` |
| 9 | Evento, regra e evidência no painel | G5, G8 |
| 10 | Falha de dados ou evento duplicado | G9 (falhas), O1 e O2 |
