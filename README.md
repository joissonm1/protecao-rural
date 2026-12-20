*Projecto da equipa Protecção Rural para o Hackathon NOSSA Seguros · ITEL 2026.*

<div align="center">

# Protecção Rural

### Seguro agrícola paramétrico: portal da NOSSA, cliente web, app iPhone/iPad e USSD

![Next.js](https://img.shields.io/badge/Next.js-15.5-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Expo](https://img.shields.io/badge/Expo-SDK_58-000020?logo=expo&logoColor=white)
![Backend](https://img.shields.io/badge/API-NestJS_10-E0234E?logo=nestjs&logoColor=white)
![Licença](https://img.shields.io/badge/Licença-MIT-3B7A16)

</div>

> **Protótipo de concurso.** Pessoas, telefones e apólices são de demonstração. A chuva vem de fontes reais (estações INAMET, CHIRPS v3, ERA5-Land), mas os pagamentos, o SMS e o USSD são simulados. Nada aqui são estatísticas da NOSSA.

---

## Índice

> Documentação técnica completa do front em [`docs/`](docs/README.md): arquitectura, ecrãs e rotas, camada de dados, convenções, testes, custos, continuidade e evolução, com o mapa dos 12 entregáveis do caderno oficial. A do backend está no repositório [`protecao-rural-backend`](https://github.com/pgaspar0/protecao-rural-backend).

1. [O que é](#o-que-é)
2. [O produto em números](#o-produto-em-números)
3. [Como o cálculo é feito e verificado](#como-o-cálculo-é-feito-e-verificado)
4. [Guia por perfil](#guia-por-perfil) (agricultor, Gestor, Operador)
5. [Arquitectura](#arquitectura)
6. [Fontes de dados](#fontes-de-dados) (incluindo a API de previsão)
7. [Instalação e execução](#instalação-e-execução)
8. [Variáveis de ambiente](#variáveis-de-ambiente)
9. [Testes](#testes)
10. [Segurança, privacidade e acessibilidade](#segurança-privacidade-e-acessibilidade)
11. [Estrutura do repositório](#estrutura-do-repositório)
12. [Serviços externos e custos](#serviços-externos-e-custos)
13. [Licenças](#licenças)
14. [Equipa e uso de IA](#equipa-e-uso-de-ia)

---

## O que é

Um **seguro paramétrico** não manda um perito à lavra. Mede a chuva acumulada durante a fase sensível da cultura e, se ela passar um limite fixado na apólice, **paga automaticamente** uma percentagem do capital seguro. O agricultor sabe desde o primeiro dia quanto pode receber e porquê.

| | |
|---|---|
| **Cuanza Sul** · risco de **seca** | Milho, batata-doce e feijão (duas épocas) · lavras a até 20 km das estações de Cela EEAC, Cela Bambuca, Gabela e Mussende |
| **Icolo e Bengo** · risco de **excesso de chuva** | Mandioca, banana e citrinos · lavras a até 20 km das estações de Quiminha (Catete) e Zango |
| **Campanha** | 2026/27 |
| **Canais** | Portal web (Gestor e Operador), cliente web, app iOS/iPadOS (Expo) e USSD `*123#` com SMS |

Este repositório tem **o front-end**: a web Next.js (landing, cliente, portal, USSD, página pública `/verificar`) na raiz e a app Expo em `mobile/`. As regras de negócio, o motor de cálculo e os dados vivem no **backend**: [`protecao-rural-backend`](https://github.com/pgaspar0/protecao-rural-backend) (NestJS + PostgreSQL/PostGIS). Quando os dois discordam, **manda o backend** (D-021).

---

## O produto em números

Os valores abaixo são os do seed do backend para a campanha 2026/27. **A UI não os escreve no código**: lê-os sempre da API (`/catalog/products`, `/quotes`, `/policies/{id}`), por isso o Gestor pode mudá-los no G3 sem tocar no front.

| | Cuanza Sul (seca) | Icolo e Bengo (excesso) |
|---|---|---|
| Produtos | `CS-MILHO`, `CS-BATATA`, `CS-FEIJAO-1`, `CS-FEIJAO-2` | `IB-MANDIOCA`, `IB-BANANA`, `IB-CITRINOS` |
| O que se mede | Chuva acumulada na fase sensível da cultura | Chuva acumulada de 1/3 a 30/4 |
| Limites (em % da chuva normal da estação, Anexo A.5) | abaixo de 75% · 60% · 45% | acima de 140% · 160% · 180% |
| Pagamento por nível | leve 25% · moderada 50% · severa 100% do capital | leve 25% · moderada 50% · severa 100% do capital |
| Adiantamento garantido (RN-95) | desligado por omissão; o Gestor pode ligá-lo no G3 | não |

O **prémio** segue o Anexo A.3 em quatro camadas (perda esperada pela frequência histórica, carga de risco, custos, margem) e mostra a decomposição ao agricultor em «Ver cálculo». O subsídio do patrocinador, quando existe, aparece separado.

---

## Como o cálculo é feito e verificado

```mermaid
flowchart LR
    A[Estação INAMET<br/>ou CHIRPS v3 corrigido] -->|fonte que decide| C{Motor<br/>shared/engine}
    B[ERA5-Land] -->|confirmação| C
    C -->|dados insuficientes| X[Fila do Operador<br/>RN-33]
    C -->|fontes discordam além de δ| X
    C -->|passa o limite| P[Indemnização<br/>capital × % do nível]
    C -->|não passa| N[Sem pagamento]
    P --> R[Recibo verificável<br/>/verificar · RN-96]
    P --> S[Pagamento simulado<br/>+ SMS e aviso]
    C --> L[(Auditoria com<br/>cadeia de hashes)]
```

1. **Medição.** Cada observação guarda o valor, a data, a estação ou o ponto, a fonte, a versão do conjunto de dados e o hash do lote (G7 · Fontes).
2. **Fonte que decide.** A fonte combinada nacional: a estação INAMET de referência, ou o CHIRPS v3 corrigido para a climatologia da estação quando a estação falha.
3. **Confirmação.** O ERA5-Land, corrigido para a mesma climatologia, só serve para confirmar. Se as duas fontes ficam de lados opostos do limite por mais do que a tolerância δ, o caso **não paga sozinho**: vai para o Operador (RN-36).
4. **Qualidade.** Com dados em falta (`DADOS_INSUFICIENTES`), nada é pago automaticamente.
5. **Nível e valor.** A chuva medida em % da normal escolhe o nível (leve, moderada, severa); o valor é `capital × percentagem do nível`, em Kz inteiros arredondados por defeito.
6. **Sem pagamentos repetidos.** Chaves únicas por apólice e janela; um segundo pedido é recusado (`CLAIM_DUPLICATE_REJECTED`, RN-51).
7. **Prova.** Cada decisão fica na auditoria com `prevHash → entryHash` (G8 verifica a cadeia) e gera um recibo que qualquer pessoa confirma em `/verificar`.
8. **Segunda opinião.** Um modelo só **assinala** casos ao Operador (RN-85); nunca altera valores (RN-82).

**O que cada pessoa vê do cálculo** (RN-89, sempre em duas camadas):

| Quem | Primeira camada (sempre à vista) | «Ver cálculo» / «Ver mais detalhes» |
|---|---|---|
| Agricultor | «Até hoje choveu X mm; o limite é T mm» e, depois da decisão, «Vai receber Y Kz» | A fórmula com os números dele, a estação, a normal e as datas |
| Gestor | Estado do sinistro, nível, valor, fonte que decide | Os quatro quadrantes das fontes, δ, distância ao limiar, versão do produto, recibo |
| Operador | Porque o caso está na fila e o que tem de decidir | A evidência das duas fontes, a diferença face a δ e a previsão até ao fim da época |

> **Indicador ≠ decisão.** Durante a época o ecrã nunca promete dinheiro. A única excepção é o bloco **«Previsão»** (chuva esperada até ao fim da época, decisão 175), sempre com essa etiqueta e o aviso de que o pagamento sai da chuva medida.

---

## Guia por perfil

### Agricultor (web, app e USSD)

| Passo | Ecrã | O que acontece |
|---|---|---|
| 1 | C1 · Entrar | Telefone e código por SMS (simulado) |
| 2 | C2 · A minha lavra | Marca a lavra no mapa. O mapa mostra as zonas com seguro (20 km à volta de cada estação), a estação que mede a chuva e o pino da lavra. Fora das zonas não deixa contratar |
| 3 | C3 · Simular | Escolhe a cultura e o capital e vê o prémio e quanto recebe em cada nível |
| 4 | C4 · Aderir | Aceita as condições (versão guardada), paga o prémio (simulado) e a apólice é emitida |
| 5 | C5 · Apólice | Certificado de uma página e PDF oficial gerado pelo backend |
| 6 | Início | Chuva até hoje face ao limite e o bloco «Previsão» |
| 7 | C7 · Avisos | Decisão, pagamento e recibo verificável |
| 8 | C8 · Reclamação | Reclamação ligada à apólice |

Sem smartphone: o mesmo percurso por **USSD `*123#`**, com SMS.

### Gestor (portal NOSSA)

O painel está organizado do **resumo para o detalhe**: cada cartão mostra uma frase e um número e abre o detalhe só quando é preciso.

| Código | Onde | Para quê |
|---|---|---|
| G2 | `/gestor` | Painel: apólices activas, chuva nas estações da carteira, sinistros, pagamentos, reserva com a previsão, o que pede atenção e o histórico de precipitação das estações (lido da API, só para o Gestor) |
| G3 | `/gestor/produto` | Escolher o produto e editar a versão em rascunho (8 parâmetros do INAMET, zona, direcção do risco, limites, preço). Publicar cria uma versão nova e imutável (RN-23) |
| G4 | `/gestor/carteira` | Apólices: lavra, estação, capital, prémio, estado e previsão |
| G10 | `/gestor/carteira/stress` | Carteira em stress por província |
| G5 | `/gestor/sinistros` | Cada sinistro com a frase simples e «Ver cálculo», evidência das fontes, nível, valor e recibo |
| G6 | `/gestor/pagamentos` | Indemnizações e adiantamentos, com repetição de pagamentos falhados |
| G7 | `/gestor/fontes` | Hierarquia das fontes, comparação por época, observações com versão e hash e o modelo de previsão |
| G8 | `/gestor/auditoria` | Registo de tudo com cadeia de hashes e o botão «Verificar cadeia» |
| G9 | `/gestor/demo` | Demonstração: repetir uma época **com** activação (2016/17, seca na Cela) e **sem** activação (1999/00, chuva normal), simular falhas de dados |
| G11 | `/gestor/novidades` | Novidades mostradas na app |
| — | `/gestor/pedidos` | Pedidos de apólice da cooperativa |

### Operador

| Código | Onde | Para quê |
|---|---|---|
| O1 | `/operador` | Fila de excepções: conflito entre fontes, dados insuficientes, assinalados pela segunda opinião |
| O2 | `/operador/casos/{id}` | O caso com a evidência das duas fontes, a diferença face a δ, a previsão e a decisão: **Aprovar** (pagar com a fonte escolhida), **Recusar** ou **Aguardar dados** (com prazo), sempre com justificação obrigatória. Não altera valores (RN-82) |

---

## Arquitectura

```mermaid
graph TB
    subgraph Clientes
        WEB[Next.js 15<br/>landing · cliente · portal · USSD · /verificar]
        APP[App Expo<br/>iPhone · iPad]
    end
    subgraph "Front (este repositório)"
        HK[Hooks TanStack Query<br/>src/lib/api]
        GW[Gateway<br/>src/lib/api/gateway]
    end
    subgraph "Backend (protecao-rural-backend)"
        API[NestJS /api/v1]
        ENG[Motor shared/engine]
        DB[(PostgreSQL 16 + PostGIS)]
        DATA[data/cache · data/ml<br/>retratos versionados com SHA-256]
    end
    WEB --> HK --> GW
    APP --> GW
    GW -->|/backend rewrite · BACKEND_URL| API
    API --> ENG --> DB
    API --> DATA
```

- **Gateway** (`src/lib/api/gateway/`, decisão 121): traduz o contrato do front (`src/lib/api/schema.d.ts`, tipos em `src/types`) para as rotas do backend. A web chega ao backend pelo rewrite `/backend` do Next (sem CORS); a app chama-o directamente com `EXPO_PUBLIC_API_URL`.
- **Telas sem `fetch`**: usam sempre os hooks de `@/lib/api`.
- **Textos por direcção do risco** em `src/lib/copy/direction.ts` («abaixo» / «acima», «a sua mandioca», «os seus citrinos»).
- **Protecção de rotas** no `middleware.ts` (G, O, C) **e** na API (`MANAGER`, `OPERATOR`, `CLIENT`).
- **Mocks MSW** só para testes (`NEXT_PUBLIC_API_MOCKING=enabled`). O site publicado fala com a API real.

---

## Fontes de dados

| Fonte | Papel | Acesso |
|---|---|---|
| **INAMET** (estações de Cela EEAC, Cela Bambuca, Gabela, Mussende, Quiminha, Zango) | Fonte que decide quando há estação | Dados cedidos só para o desafio; **não estão neste repositório nem no site público**: o G2 lê os agregados da API, só para o Gestor (decisão 193) |
| **CHIRPS v3** (Climate Hazards Center, UCSB) | Fonte que decide quando a estação falha, corrigida para a climatologia da estação | Domínio público; descarregado pelo `data/pipeline/fetch_real_chirps.py` do backend |
| **ERA5-Land** (ECMWF / Copernicus) | Confirmação independente | Licença Copernicus |
| **Previsão de precipitação** (RandomForest, 2010–2025) | Bloco «Previsão» até ao fim da época (RN-85). Só informa, nunca decide | Ver abaixo |
| **OpenStreetMap** | Mapa base | ODbL, «© OpenStreetMap» visível |

### API de previsão de precipitação (serviço de ML)

Serviço FastAPI que prevê a **chuva mensal acumulada** por estação. Foi treinado com 2010–2025 (modelo RandomForest de Water Santana).

| Método | Rota | Resposta |
|---|---|---|
| GET | `/health` | Estado e se o modelo está carregado |
| GET | `/provinces` | `Cuanza-Sul`, `Icolo-e-Bengo` |
| GET | `/stations?provincia=` | Estações com altitude (ex.: `CELA_EEAC` 1304 m, `GABELA` 1087 m, `QUIMINHA` 36 m, `ZANGO` 149 m) |
| POST / GET | `/predict` | `{ provincia, station, month (1–12), altitude? }` → `predicted_precipitation_mm` |

**Como entra na plataforma:** o backend **não chama o modelo em tempo real**. O `data/pipeline/fetch_rain_outlook.py` tira um retrato versionado das previsões (`data/ml/rain_outlook_cuanza_sul.json`, com o SHA-256 de cada resposta e a comparação com a normal INAMET). A API só lê esse retrato e soma a chuva já medida, pelo que a demonstração funciona sem o servidor do modelo. O front recebe o resultado em quatro rotas:

| Rota | Ecrã |
|---|---|
| `GET /policies/{id}/rain-outlook` | Início do cliente (web e app) |
| `GET /admin/policies/{id}/rain-outlook` | G4 e O2 |
| `GET /admin/portfolio/rain-outlook` | G2 (reserva e alertas antecipados) |
| `GET /admin/sources/rain-outlook` | G7 (modelo, período de treino, estações) |

Por agora o retrato (`data/ml/rain_outlook_cuanza_sul.json`) só cobre o **Cuanza Sul**. Para as apólices do Icolo e Bengo, ou para uma estação sem previsão, a API responde `422 RAIN_OUTLOOK_NOT_AVAILABLE` e o bloco simplesmente não aparece.

**Citações:** Funk *et al.* (2015), *Scientific Data* 2, 150066 (CHIRPS) · Muñoz-Sabater *et al.* (2021), *ESSD* 13, 4349–4383 (ERA5-Land) · © OpenStreetMap contributors, ODbL 1.0.

---

## Instalação e execução

**Pré-requisitos:** Node.js 20+, npm, Git. Para a API local: Docker. Para a app no iPhone: macOS com Xcode.

```bash
# 1. Backend (noutro terminal), ver o README do backend
git clone https://github.com/pgaspar0/protecao-rural-backend.git
cd protecao-rural-backend && docker compose up -d     # API em http://localhost:4000, Swagger em /docs

# 2. Web
git clone https://github.com/joissonm1/protecao-rural.git
cd protecao-rural
npm install
npm run dev                                           # http://localhost:3000
```

**App (iPhone/iPad):**

```bash
cd mobile
npm install
cp .env.example .env            # EXPO_PUBLIC_API_URL aponta para a API
npx expo start                  # desenvolvimento
```

Build de Release para um aparelho com conta Apple gratuita: ver `mobile/README.md`. Com o Xcode 26 é preciso aplicar `mobile/patches/expo-modules-jsi-xcode26.patch` depois de cada `npm install`.

### Contas de demonstração

As contas são criadas pelo seed do backend. As palavras-passe vêm das variáveis `SEED_*` do backend e **não estão neste repositório**.

| Perfil | Entrada | Conta |
|---|---|---|
| Gestor | `/entrar` | `gestor@nossa.ao` |
| Operador | `/entrar` | `operador@nossa.ao` |
| Agricultora (Dona Esperança, fictícia) | `/cliente/entrar` | telefone `900 000 003`, código por SMS simulado |
| USSD | `/ussd` | marcar `*123#` |

### Comandos

| Comando | Para quê |
|---|---|
| `npm run dev` · `npm run build` · `npm start` | Desenvolvimento, build e produção |
| `npm run typecheck` · `npm run lint` | TypeScript e ESLint |
| `npm test` | Vitest (gateway, cálculo dos escalões, textos por direcção, protecção de rotas) |
| `npm run test:contract` | Contrato front ↔ backend contra a API publicada |
| `npm run api:types` | Gera `src/lib/api/schema.d.ts` a partir de `$OPENAPI_URL` |
| `cd mobile && npm run typecheck` | Tipos da app |

### Publicação

| Parte | Onde | Endereço |
|---|---|---|
| Web | Vercel (`npx vercel --prod` a partir da raiz) | https://protecao-rural-lilac.vercel.app |
| API + PostgreSQL/PostGIS | VPS Contabo gerida pelo Coolify (`docker-compose.coolify.yml` do backend) | https://api.13.140.175.150.sslip.io (Swagger em `/docs`) |

No Vercel: `BACKEND_URL` aponta para a API, `NEXT_PUBLIC_API_MOCKING=disabled`.

---

## Variáveis de ambiente

Nenhuma é secreta: as `NEXT_PUBLIC_*` e `EXPO_PUBLIC_*` vão para o browser ou para a app. Modelos em `.env.example` e `mobile/.env.example`.

| Variável | Onde | Para quê |
|---|---|---|
| `BACKEND_URL` | web (servidor) | API para onde o Next encaminha `/backend/*` |
| `NEXT_PUBLIC_API_URL` | web | Base da API vista pelo browser (por omissão `/api/v1`) |
| `NEXT_PUBLIC_API_MOCKING` | web | `enabled` liga o MSW (só testes) |
| `NEXT_PUBLIC_DEMO_MODE` | web | `false` esconde o G9 |
| `USSD_GATEWAY_URL` | web (servidor) | Gateway USSD externo; sem ela usa o `/ussd` do backend |
| `OPENAPI_URL` | ferramenta | Contrato para `npm run api:types` |
| `EXPO_PUBLIC_API_URL` | app | API usada pela app |
| `EXPO_PUBLIC_SITE_URL` | app | Site público (páginas legais e verificação de recibos) |

---

## Testes

| O quê | Como |
|---|---|
| Unitários e gateway | `npm test` (Vitest): tradução das rotas, previsão, escalões em % da normal, textos por direcção, protecção de rotas e redireccionamentos seguros |
| Contrato com a API | `npm run test:contract` |
| Backend | `npm test` e `npm run test:e2e` no repositório do backend (motor, auditoria, idempotência, dados insuficientes, conflito, Icolo e Bengo, as 10 demonstrações) |

---

## Segurança, privacidade e acessibilidade

- **Sem segredos no repositório:** só `.env.example`. As palavras-passe de demonstração vêm do ambiente do backend.
- **Sessão:** termina após 30 min sem actividade; na app o token fica no `expo-secure-store` e há Face ID opcional.
- **Cabeçalhos:** `nosniff`, `Referrer-Policy`, `X-Frame-Options: DENY`, `frame-ancestors 'none'`, `Permissions-Policy`.
- **Redireccionamentos:** `safeNext` recusa outras origens.
- **Dados pessoais:** só fictícios; documento sempre mascarado; sem estatísticas nem rastreio (ver `/cookies`).
- **Acessibilidade:** contraste AA, foco visível, estados com ícone e palavra, áreas de toque ≥ 48 px no cliente, `prefers-reduced-motion` respeitado.

Páginas legais: `/privacidade`, `/termos`, `/reembolso`, `/cookies`, `/acessibilidade`.

---

## Estrutura do repositório

```text
protecao-rural/
├── src/
│   ├── app/                  rotas: (site) landing · (cliente) · gestor · operador · ussd · verificar · (legal)
│   ├── features/             um ecrã por pasta (dashboard, product, portfolio, claims, exceptions, sources, audit, demo, cliente…)
│   ├── components/           ui/ (primitivos) · shared/ (AppShell, tabelas) · domain/ (gráfico da chuva, previsão, evidência)
│   ├── lib/api/gateway/      tradução contrato do front ↔ backend
│   ├── lib/copy/direction.ts textos que dependem da direcção do risco
│   ├── lib/geo/coverage.ts   estações de referência e zonas de 20 km
│   ├── mocks/                MSW, só para testes
│   └── types/                tipos do contrato
├── mobile/                   app Expo (iPhone e iPad)
├── docs/                     documentação do front (índice em docs/README.md), SPEC, decisões, licenças
└── public/                   logótipos, fotografias da landing
```

---

## Serviços externos e custos

Quadro único do sistema (front e backend). Detalhe, piloto, produção e fontes dos preços em [`docs/06-custos.md`](docs/06-custos.md); a parte do backend em [`13-custos-e-operacao-backend.md`](https://github.com/pgaspar0/protecao-rural-backend/blob/master/docs/13-custos-e-operacao-backend.md).

| Fase | Front | Backend | Total |
|---|---|---|---|
| **Hoje (protótipo)** | 0 (Vercel Hobby, GitHub, conta Apple gratuita, OpenStreetMap) | 12 USD/mês (VPS Contabo com Coolify; sslip.io, TLS e Resend a 0) | **12 USD/mês** de infra-estrutura, mais 20 USD/mês de Claude para a equipa |
| **Piloto (uma campanha)** | 124 USD no arranque (Apple 99/ano, Google Play 25) + 20 a 40 USD/mês (Vercel Pro, EAS) | Réplica e cópias da base: 1 a 3 vezes o VPS | Mais SMS, USSD e pagamentos, **a confirmar** com a operadora e o fornecedor |

Simulados, sem custo hoje: pagamento por carteira móvel, SMS, USSD e emissão. Os preços de tabela foram consultados a 20/12/2026.

---

## Licenças

- **Dependências:** MIT, ISC, BSD, Apache-2.0 e OFL-1.1 (fontes), nada GPL/AGPL. Tabelas em `docs/licencas.md` e `mobile/LICENCAS.md`.
- **Backend:** MIT (só o código; os dados INAMET ficam de fora).
- **Este repositório:** [MIT](LICENSE), só para o código. Ficam de fora o nome e o logótipo da NOSSA, os logótipos das instituições e os dados INAMET.
- **Fotografias:** créditos em [`public/landing/CREDITOS.md`](public/landing/CREDITOS.md) (Unsplash) e `mobile/assets/fotos/CREDITOS.md`.
- **Marcas:** «NOSSA Seguros» e o seu logótipo pertencem à NOSSA Seguros. Os logótipos das instituições (ITEL, GGPEN, CHC/UCSB, Copernicus, ECMWF) foram tirados dos sites oficiais e são usados só no âmbito do hackathon.

---

## Equipa e uso de IA

Equipa Protecção Rural (Hackathon NOSSA Seguros · ITEL 2026). O modelo de previsão de precipitação é de Water Santana.

Usámos **Claude (Anthropic)** para desenhar ecrãs e para assistência no código, nos testes e na documentação. As regras do produto (limites, preço, fontes, RN-xx) vêm do regulamento, do workshop com o INAMET e da equipa. Cada decisão fica registada em `docs/decisoes.md`, e nenhum código entra sem tipos, lint e testes.

<div align="center">

**Protecção Rural · Hackathon NOSSA Seguros · ITEL 2026**

</div>
