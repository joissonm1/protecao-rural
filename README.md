*Projecto criado para o Hackathon NOSSA Seguros · ITEL 2026 pela equipa Joisson, Victor, Paulo e Carlos.*

<div align="center">

# Protecção Rural

### Seguro paramétrico de seca para o massango do Cunene · Portal web, app do agricultor e USSD

![Next.js](https://img.shields.io/badge/Next.js-15.5-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Expo](https://img.shields.io/badge/Expo-SDK_58-000020?logo=expo&logoColor=white)
![MSW](https://img.shields.io/badge/MSW-2.15-FF6A33?logo=mockserviceworker&logoColor=white)
![Licença](https://img.shields.io/badge/Licença-por_decidir-lightgrey)

</div>

> **Dados fictícios de demonstração.** A época simulada é 2018-19. As séries de chuva, NDVI e carteira são **ilustrativas** e não representam estatísticas da NOSSA, do INAMET nem do GGPEN.

---

## Índice

1. [Descrição](#descrição)
   - [Documentação do projecto (fonte de verdade)](#documentação-do-projecto-fonte-de-verdade)
2. [Como funciona o seguro](#como-funciona-o-seguro)
3. [Arquitectura](#arquitectura)
4. [Estrutura do projecto](#estrutura-do-projecto)
5. [Stack tecnológica](#stack-tecnológica)
6. [Telas implementadas](#telas-implementadas)
7. [Critérios do regulamento e demonstrações](#critérios-do-regulamento-e-demonstrações)
8. [API (contrato v1)](#api-contrato-v1)
9. [Autenticação e segurança](#autenticação-e-segurança)
10. [Instalação e execução](#instalação-e-execução)
11. [Variáveis de ambiente](#variáveis-de-ambiente)
12. [Testes e verificação](#testes-e-verificação)
13. [Serviços externos e custos](#serviços-externos-e-custos)
14. [Fontes de dados e citações](#fontes-de-dados-e-citações)
15. [Licenças das dependências](#licenças-das-dependências)
16. [Equipa](#equipa)
17. [Gestão do projecto](#gestão-do-projecto)
18. [Uso de inteligência artificial](#uso-de-inteligência-artificial)
19. [Referências](#referências)
20. [Licença](#licença)

---

## Descrição

**Protecção Rural** é o protótipo de um **seguro paramétrico de seca** para o massango (milho miúdo) nos municípios de **Ombadja e Cuanhama, no Cunene**. Foi construído para o desafio da NOSSA Seguros no Hackathon ITEL 2026.

"Paramétrico" quer dizer que **não se avalia o prejuízo na lavra**: mede-se a chuva acumulada na época por satélite e, se ficar abaixo de um limiar, o seguro paga automaticamente, sem peritagem. Isto torna o seguro viável para pequenos agricultores, longe de balcões e com valores baixos.

O protótipo cobre o processo de ponta a ponta, com três canais:

- **Portal web do Gestor e do Operador** (NOSSA): produto e versões, carteira, sinistros, pagamentos, fontes de dados, auditoria e fila de excepções.
- **Cliente web e app Expo do agricultor**: registo com OTP, localização da lavra no mapa, simulação, adesão e pagamento (Unitel Money simulado), apólice, chuva da época, avisos e reclamação.
- **Simulador USSD (`*123#`)**: o mesmo percurso para quem não tem smartphone.

Enquanto a API real (NestJS, do Paulo) não existe, todos os pedidos são servidos por um **backend fictício** (MSW no browser, transporte de mock na app), com as mesmas regras de negócio (`RN-xx`) do contrato v1.

---

## Documentação do projecto (fonte de verdade)

> **Este bloco é actualizado sempre que os documentos de referência mudam.** O README resume; quando houver diferença, mandam os documentos abaixo. Estado de referência: **SPEC v0.3 · 19/11/2026**.

| Documento | Para quê | Manda em |
|---|---|---|
| [`docs/SPEC.md`](docs/SPEC.md) | Especificação da UI v0.3: design system, modelo do produto, ecrãs C/G/O, USSD, landing, 10 demonstrações | Comportamento e textos da UI |
| [`docs/DECISIONS.md`](docs/DECISIONS.md) | Decisões de produto D-001… (piloto, cores, plataforma parametrizável, fontes, landing) | Porquê de cada regra do produto |
| [`CLAUDE.md`](CLAUDE.md) | Regras que não se negociam, convenções de código, língua, acessibilidade | Convenções de código |
| [`docs/decisoes.md`](docs/decisoes.md) | Decisões de implementação deste repositório (1–114) | Ambiguidades resolvidas nas telas |
| [Canvas de design](https://claude.ai/artifact/8hdj67KFNkCcKuv2kA2oWE#page-92af2320fb51) | «Protecção Rural — Design da plataforma» (Claude): referência visual de todos os ecrãs e da landing | Aspecto visual |
| `design/screens/*.dc.html` | Cópia local das telas do canvas | Textos de cada tela |

**O que mudou na v0.3 (19/11):** o produto passa a ser **parametrizável** (cultura, região e direcção do risco; o excesso de chuva entra como produto B), os textos invertem-se conforme a direcção do risco, as fontes de dados seguem o workshop de 14/11, o risco de base mostra os quatro quadrantes e há uma **landing page pública** (`/`).

**Calendário:** protótipo entregue a **21/11**; feedback de 22 a 26/11; hackathon de 53 h de **27 a 29/11** (entrega final domingo às 13:00).

**Estado actual vs alvo.** O `CLAUDE.md` descreve a arquitectura alvo da equipa (`api/` NestJS + PostgreSQL/PostGIS + Prisma, `web/`, `mobile/`, `shared/`, Docker Compose, pnpm). Este repositório tem hoje a web na raiz (`src/`) e a app em `mobile/`, com o **backend fictício** (MSW) no lugar da API. Tudo o que está documentado abaixo descreve **o que existe hoje**; a passagem para a API real faz-se mudando `NEXT_PUBLIC_API_MOCKING` e `EXPO_PUBLIC_API_MOCKING`.

---

## Como funciona o seguro

| Parâmetro | Valor | Regra |
|---|---|---|
| Época | Chuva acumulada de 1/12 a 31/3 | Demonstração: 2018/19 |
| Limiar de activação (T) | 310 mm | Abaixo de T começa a pagar |
| Limiar de saída (E) | 185 mm | Abaixo de E paga 100% do capital |
| Curva | Linear entre T e E ("Escalões" ainda ilustrativa) | RN-56 |
| Capital | 50 000 ou 100 000 Kz | — |
| Prémio | 12,9% do capital; o patrocinador paga 60% | — |
| Dinheiro | Kz inteiros | RN-57 |
| Fonte principal | CHIRPS (satélite, ~5 km) | — |
| Confirmação | ERA5-Land; se discordarem, o caso vai para uma pessoa | RN-34, RN-35 |

**Exemplo da demonstração** (sinistro `SN-2019-000123`): chuva de 195,3 mm, abaixo de 310 mm. O pagamento é proporcional à distância entre T e E e dá **91 760 Kz**.

```
Pagamento = Capital × (T − chuva) / (T − E)     limitado entre 0 e o capital
```

O cálculo está em `src/components/domain/payout.ts` (testado em `npm test`) e é o mesmo na web, na app e no USSD.

---

## Arquitectura

```
┌────────────────────────────────────────────────────────────────────────┐
│                         Browser / Telemóvel                            │
│                                                                        │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────────┐  │
│  │ Portal Gestor e  │  │  Cliente web     │  │  App Expo (mobile)  │  │
│  │ Operador (Next)  │  │  + USSD (Next)   │  │  iOS · Android       │  │
│  └────────┬─────────┘  └────────┬─────────┘  └──────────┬───────────┘  │
│           │  hooks TanStack Query + openapi-fetch       │              │
│           └──────────────┬──────┘                       │              │
│                          ▼                              ▼              │
│              ┌───────────────────────┐     ┌─────────────────────────┐ │
│              │ MSW (Service Worker)  │     │ Transporte de mock      │ │
│              └───────────┬───────────┘     └────────────┬────────────┘ │
│                          └──────────────┬───────────────┘              │
│                                         ▼                              │
│                    Backend fictício partilhado (TS puro)               │
│                    src/mocks/cliente · src/mocks/handlers*             │
└────────────────────────────────────────────────────────────────────────┘
                     (futuro) ──► API NestJS /api/v1 (Paulo)
```

```mermaid
graph TB
    subgraph "Clientes"
        GW[Portal Gestor/Operador<br/>Next.js]
        CW[Cliente web + USSD<br/>Next.js]
        APP[App do agricultor<br/>Expo / React Native]
    end

    subgraph "Camada de dados"
        HK[Hooks TanStack Query<br/>src/lib/api]
        OF[openapi-fetch<br/>/api/v1]
    end

    subgraph "Backend fictício (hoje)"
        MSW[MSW Service Worker]
        MT[Transporte de mock da app]
        BE[(Backend TS puro<br/>seed + regras RN-xx)]
    end

    subgraph "Serviços externos"
        OSM[Mosaicos OpenStreetMap]
        API[API NestJS real<br/>por ligar]
    end

    GW & CW --> HK --> OF
    OF --> MSW --> BE
    APP --> MT --> BE
    OF -. NEXT_PUBLIC_API_MOCKING=disabled .-> API
    CW & APP --> OSM
```

**Decisões de arquitectura principais** (detalhe em `docs/architecture.md` e `docs/decisoes.md`, 114 decisões registadas):

- Um só repositório: a web na raiz e a app em `mobile/`, que lê `src/types`, `src/mocks/cliente`, `payout.ts`, `format.ts` e `tokens.ts` pelo alias `@shared/*`.
- As telas nunca chamam `fetch`: usam hooks de `@/lib/api`. Trocar de mock para API real é mudar uma variável.
- Os filtros vivem nos search params; o Zustand só guarda a sessão e o relógio da demo.
- O `middleware.ts` protege as rotas por perfil (G, O, C) a partir do cookie `pr_role`; a API real tem de validar também.

---

## Estrutura do projecto

<details>
<summary><b>Abrir a árvore do repositório</b></summary>

```text
protecao-rural/
├── design/
│   └── screens/                 telas de referência (.dc.html) G1–G9, O1–O2, C1–C8, USSD
├── docs/
│   ├── skills/protecao-rural-design.md
│   ├── victor/                  contexto, plano e QA/segurança da parte do cliente
│   ├── architecture.md          rotas, pastas, fluxo de um pedido
│   ├── conventions.md           código, texto e ramos
│   ├── data-layer.md            mocks, hooks e passagem ao OpenAPI real
│   ├── SPEC.md                  especificação da UI v0.3 (fonte de verdade)
│   ├── DECISIONS.md             decisões de produto D-001…
│   ├── decisoes.md              114 decisões de implementação
│   ├── design-system.md         tokens, componentes, estados
│   ├── guia-das-telas.md        o que é cada tela e para que serve
│   └── licencas.md              licenças de todas as dependências
├── mobile/                      app Expo do agricultor
│   ├── assets/
│   ├── scripts/smoke-mock.ts    percurso completo sobre o mock
│   ├── src/{api,app,components,hooks,lib,theme}
│   ├── app.json · metro.config.js · package.json
│   ├── DECISOES.md · LICENCAS.md · README.md
│   └── .env.example
├── public/
│   ├── assets/                  logótipos NOSSA (uso no âmbito do hackathon)
│   ├── landing/                 hero.jpg, agricultora.jpg, nossa-mark.png (landing)
│   └── mockServiceWorker.js     worker do MSW
├── scripts/
│   ├── e2e-cliente.mjs          E2E do cliente (18 passos, Playwright)
│   └── shoot.mjs                capturas a 1440 px
├── src/
│   ├── app/
│   │   ├── (auth)/entrar        G1 login comum
│   │   ├── page.tsx             landing pública (/)
│   │   ├── (cliente)/           C1–C8 (entrada em /cliente/entrar)
│   │   ├── gestor/(portal)/     G2–G10
│   │   ├── operador/(portal)/   O1, O2, sinistros em leitura
│   │   ├── ussd/                simulador USSD
│   │   ├── globals.css          tokens @theme (Tailwind v4)
│   │   └── providers.tsx        TanStack Query + arranque do MSW
│   ├── components/
│   │   ├── domain/              RainChart, PayoutCurve, payout.ts, severity.ts, SourceEvidenceCard…
│   │   ├── shared/              AppShell, Sidebar, TopBar, StatusBadge, RuleTag, ClaimsTable…
│   │   └── ui/                  primitivos estilo shadcn (Radix + cva)
│   ├── features/                audit, auth, claims, cliente, dashboard, demo, exceptions, landing,
│   │                            payments, portfolio, product, sources, ussd
│   ├── lib/
│   │   ├── api/                 cliente openapi-fetch, query keys, hooks
│   │   ├── format.ts            Kz, mm, datas em hora de Angola
│   │   ├── route-guard.ts       regra única de protecção de rotas
│   │   └── cliente-constants.ts · csv.ts · demo-mode.ts · tokens.ts · use-list-params.ts
│   ├── mocks/
│   │   ├── cliente/             backend fictício do cliente (web + app)
│   │   ├── constants.ts         época, datas, prefixos, limiares
│   │   ├── data.ts · data-v3.ts seed do portal e dados v0.3
│   │   └── handlers*.ts         rotas MSW
│   ├── stores/                  Zustand: session, demo-clock
│   ├── types/                   tipos do contrato (api.ts, cliente.ts)
│   └── middleware.ts            guarda de rotas por perfil
├── .env.development · .env.example
├── CLAUDE.md                    regras e estado do projecto
├── next.config.ts               cabeçalhos de segurança
└── package.json · tsconfig.json · vitest.config.mts · eslint.config.mjs
```
</details>

---

## Stack tecnológica

### Web (raiz)

| Camada | Tecnologia | Versão | Porquê |
|---|---|---|---|
| Framework | Next.js (App Router) | 15.5.29 | Rotas por pasta, layouts por perfil, middleware para proteger rotas |
| UI | React | 19.1.0 | Base do Next 15 |
| Linguagem | TypeScript | 5.9 | Tipos do contrato partilhados entre web e app |
| Estilos | Tailwind CSS (`@theme`) | 4 | Tokens num só sítio (`globals.css`); nunca hex soltos nas telas |
| Componentes | Estilo shadcn/ui: Radix + class-variance-authority | Radix 1.x · cva 0.7 | Diálogos acessíveis e variantes sem biblioteca pesada |
| Dados | TanStack Query + openapi-fetch | 5.107 · 0.17 | Cache, estados de carga e cliente tipado pelo OpenAPI |
| Mocks | MSW (Mock Service Worker) | 2.15 | API fictícia no browser, também no deploy, até haver API real |
| Estado local | Zustand | 5.1 | Só sessão e relógio da demo |
| Gráficos | Recharts | 2.15 | Chuva acumulada, curva de pagamento, barras de pagamentos |
| Mapa | Leaflet (sem `react-leaflet`) | 1.9.4 | BSD-2; `react-leaflet` tem licença Hippocratic (regra 7) |
| Ícones | lucide-react | 1.72 | ISC; ícone + palavra nos estados |
| Fontes | Inter, Plus Jakarta Sans (`@fontsource-variable`) | 5.3 | OFL-1.1, servidas localmente (sem Google Fonts) |
| Testes | Vitest + Testing Library + jsdom | 3.2 | Cálculo do pagamento, regras, segurança, rotas |
| E2E e capturas | Playwright | 1.65 | E2E do cliente e capturas a 1440 px |
| Tipos da API | openapi-typescript | 7.13 | Gera `schema.d.ts` a partir do OpenAPI |

### App do agricultor (`mobile/`)

| Camada | Tecnologia | Versão | Porquê |
|---|---|---|---|
| Plataforma | Expo SDK + Expo Router | 58 | Corre no Expo Go sem build nativo |
| Runtime | React Native | 0.88.1 | iOS e Android |
| Mapa | react-native-maps (`UrlTile` OpenStreetMap no Android, Apple Maps no iOS); Leaflet na versão web | 1.29.11 · 1.9.4 | Sem chave Google (decisões 96 e 110) |
| Sessão | expo-secure-store | 58 | Token guardado de forma cifrada no aparelho |
| Rede | @react-native-community/netinfo + AsyncStorage | 12.0 · 2.2 | Estado "Está sem Internet" e cópia offline |
| PDF | expo-print + expo-sharing | 58 | Apólice em PDF |
| Localização | expo-location | 58 | "Usar a minha localização" no C2 |

---

## Telas implementadas

Cada tela foi feita a partir de `design/screens/<código>*.dc.html`, com os textos copiados tal como estão. O guia completo está em `docs/guia-das-telas.md`.

### Landing pública

| Rota | Conteúdo | Estado |
|---|---|---|
| `/` | Hero com fotografia e escudo da agricultura em CSS 3D, faixa de instituições (NOSSA, ITEL, INAMET, GGPEN, CHIRPS, ERA5), problema, manifesto, como funciona, protecções (da API), simulador (da API), confiança e risco de base, parceiros, **app para Android e iOS** (em vez do login web) e USSD, perguntas e rodapé editorial com aviso de protótipo. Ícone do site com o símbolo da NOSSA (decisões 109, 111 e 112) | ✅ |

### Gestor (G) e Operador (O)

| Código | Rota | Tela | Estado |
|---|---|---|---|
| G1 | `/entrar` | Login comum, redirecciona por perfil | ✅ |
| G2 | `/gestor` | Painel (KPIs, chuva, pagamentos, atenção, modal RN-54) | ✅ |
| G3 | `/gestor/produto` | Produto e versões | ✅ |
| G4 | `/gestor/carteira` · `/[id]` | Carteira: lista, painel lateral e página | ✅ |
| G10 | `/gestor/carteira/stress` | Carteira em stress (v0.3) | ✅ |
| G5 | `/gestor/sinistros` · `/[id]` | Sinistros: quatro quadrantes, frase simples, segunda opinião | ✅ |
| G6 | `/gestor/pagamentos` | Pagamentos e repetição | ✅ |
| G7 | `/gestor/fontes` | Fontes de dados e hierarquia | ✅ |
| G8 | `/gestor/auditoria` | Auditoria com cadeia de hashes | ✅ |
| G9 | `/gestor/demo` | Modo demonstração (relógio, falhas, produto A/B) | ✅ |
| O1 | `/operador` | Fila de excepções | ✅ |
| O2 | `/operador/casos/[id]` | Caso e decisão | ✅ |
| — | `/operador/sinistros` | Sinistros em modo leitura | ✅ |

### Cliente (C) e USSD

| Código | Rota | Tela | Web | App |
|---|---|---|---|---|
| C1 / C1b | `/cliente/entrar` · `/cliente/codigo` | Entrar e código OTP | ✅ | ✅ |
| C2 | `/lavra` | Lavra no mapa ou por coordenadas; área mínima 0,25 ha; culturas «Em breve» | ✅ | ✅ (mapa nativo e Leaflet na web) |
| C2+ | — | As minhas lavras: lista, estado do seguro, simular por lavra, registar nova (decisão 110) | — | ✅ |
| App | — | Abertura animada, introdução em 3 passos, Início simples com atalhos, Perfil e definições (avisos, ajuda, sair) (decisão 114) | — | ✅ |
| C3 | `/simular` | Simulação e "Se chover → Recebe" | ✅ | ✅ |
| C4 / C4b | `/adesao/[quoteId]` · `/emitida` | Condições, pagamento, apólice emitida | ✅ | ✅ |
| C5 | `/apolices` · `/[id]` · `/imprimir` | Apólice e PDF | ✅ | ✅ |
| C6 | `/chuva/[policyId]` | Chuva da época | ✅ | ✅ |
| C7 | `/notificacoes` | Avisos e SMS | ✅ | ✅ |
| C8 | `/reclamacao` | Reclamação | ✅ | ✅ |
| USSD | `/ussd` | Simulador `*123#` | ✅ | ✅ (menu Demonstração) |

---

## Critérios do regulamento e demonstrações

### O que desclassifica (regulamento) e como o cumprimos

| Critério | Estado | Evidência |
|---|---|---|
| Protótipo só visual / sem ponta a ponta | ✅ Cumpre (com mocks) | `scripts/e2e-cliente.mjs`: 18/18 passos; E2E do USSD; `npm run smoke` na app |
| Fonte de dados externa e verificável | ⚠️ Parcial | Cada valor mostra a fonte (CHIRPS, ERA5-Land, INAMET, GGPEN); séries marcadas ILUSTRATIVAS; a ligação real é da API/dados |
| Prémio ou indemnização sem cálculo explicável | ✅ Cumpre | Fórmula visível ("ver cálculo" no G5), `payout.ts` testado (91 760 Kz com 195,3 mm) |
| Sem registos de auditoria | ✅ Cumpre no portal | G8 com cadeia de hashes e verificação (`/admin/audit/verify`) |
| Credenciais expostas | ✅ Cumpre | Nenhum segredo no repositório nem no histórico; `.env*` versionados só têm valores públicos |
| Componentes sem licença clara | ✅ Cumpre (dependências) | `docs/licencas.md`: nada GPL/AGPL/Hippocratic no código entregue. Em aberto: licença do nosso código |

### Pesos da avaliação

Processo completo 20% · valor para o cliente 20% · dados e risco de base 15% · produto/preço 15% · segurança e auditoria 10% · facilidade de utilização 5%.

### As 10 demonstrações

| # | Demonstração | Onde |
|---|---|---|
| 1 | Registar cliente e localização | C1, C2 (web e app) |
| 2 | Simular | C3 |
| 3 | Aceitar e pagar | C4 (carteira a terminar em `000` simula falta de saldo) |
| 4 | Emitir e consultar apólice | C4b, C5 |
| 5 | Dado climático | G7, C6 |
| 6 | Sem e com activação | G9 (relógio da demo), G2 |
| 7 | Cálculo | G5 "ver cálculo", C3 |
| 8 | Pagar e notificar | G6, C7, USSD |
| 9 | Evidência no painel | G2, G5, O2 (`SourceEvidenceCard`, perfil do campo) |
| 10 | Falha de dados ou duplicado | G9 falhas, O1/O2, `APOLICE_DUPLICADA` (RN-05) |

---

## API (contrato v1)

Prefixo `/api/v1`. Hoje servido pelo MSW (`src/mocks/handlers*.ts`); o OpenAPI v0.1 da API real gera os tipos com `npm run api:types`. Erros chegam como `{ code, message, rule }`.

| Domínio | Método | Rota | Para quê |
|---|---|---|---|
| **Auth** | POST | `/auth/login` | Login do Gestor e do Operador |
| | POST | `/auth/register` | Registo do agricultor |
| | POST | `/auth/otp/request` · `/auth/otp/verify` | Código por SMS (3 tentativas, expira em 5 min) |
| **Lavras** | GET/POST | `/farms` | Listar e criar lavras |
| | GET | `/farms/regions` | Regiões cobertas (Ombadja, Cuanhama) |
| **Produto** | GET | `/products/active` · `/catalog/products` | Produto activo e catálogo A/B |
| **Simulação** | POST | `/quotes` · GET `/quotes/:id` | Simular prémio e pagamento |
| | POST | `/quotes/:id/accept` | Aceitar condições (RN-20) |
| **Apólices** | GET | `/policies` · `/policies/:id` | Apólices do agricultor |
| | POST | `/policies/:id/premium-payment` | Pagamento do prémio (Unitel Money simulado) |
| | GET | `/policies/:id/index` · `/policies/:id/claims` | Chuva da época e sinistros |
| **Cliente** | GET | `/notifications` · POST `/notifications/read` | Avisos |
| | POST | `/complaints` | Reclamação |
| | GET | `/terms/current` | Condições em vigor |
| **USSD/SMS** | POST | `/ussd/session` | Sessão USSD |
| | GET | `/sms/inbox` | Caixa de SMS simulada (**só demo**, não pode existir na API real) |
| **Gestor** | GET | `/admin/dashboard` | Painel |
| | GET/POST/PUT | `/admin/products/:id/versions[/:v][/publish]` | Versões do produto |
| | GET | `/admin/policies[/:id]` · `/admin/claims[/:id]` | Carteira e sinistros |
| | GET | `/admin/payments` · POST `/admin/payments/:id/retry` | Pagamentos |
| | GET | `/admin/sources` · `/comparison` · `/hierarchy` | Fontes de dados |
| | GET/POST | `/admin/observations` · `/admin/observations/ingest` | Observações de chuva |
| | POST | `/admin/evaluations/run` | Avaliação da época |
| | GET | `/admin/audit` · `/admin/audit/verify` | Auditoria e verificação da cadeia |
| | GET | `/admin/quadrants` · `/admin/indicators` · `/admin/second-opinion/flags` | v0.3: quadrantes e segunda opinião |
| | GET | `/admin/portfolio/stress` · `/admin/land-use` · `/admin/farm-profile` | v0.3: stress e GGPEN |
| **Operador** | GET | `/ops/exceptions[/:id]` | Fila de excepções |
| | POST | `/ops/exceptions/:id/decision` | Decisão do operador (RN-81) |
| **Demo** | GET/POST | `/demo/clock` · `/demo/client-clock` · `/demo/product` | Relógio e produto da demo |
| | POST | `/demo/failures` · `/demo/replay` · `/demo/reset` | Simular falhas, repetir época, repor |

Rotas que só existem no mock e têm de ser pedidas à API: `/admin/sources/comparison`, `/demo/product`, PDF da apólice, exportação completa e as rotas v0.3 acima.

---

## Autenticação e segurança

| Camada | Implementação |
|---|---|
| Login Gestor/Operador | Email + palavra-passe → token; cookie `pr_role` para o middleware |
| Login do agricultor | Telefone + OTP de 6 números (3 tentativas, reenvio após 60 s, expira em 5 min); o OTP **nunca** vem na resposta da API |
| Protecção de rotas | `src/middleware.ts` + `guardRoute` (G, O, C); perfil desconhecido = sem sessão (decisão 92) |
| Sessão | Termina após 30 min sem actividade (web e app) |
| Token na app | `expo-secure-store` |
| Redireccionamento | `safeNext` recusa `//`, `\`, espaços, controlo e outras origens (open redirect corrigido) |
| Cabeçalhos HTTP | `nosniff`, `Referrer-Policy`, `X-Frame-Options: DENY`, `frame-ancestors 'none'`, `Permissions-Policy`, sem `X-Powered-By` |
| Dados pessoais | Documento sempre mascarado; seed da demo fora do bundle quando os mocks estão desligados |
| Auditoria | Cadeia de hashes no G8, verificável |
| Segredos | Nenhum no repositório; variáveis `NEXT_PUBLIC_*` e `EXPO_PUBLIC_*` são públicas por definição |
| Acessibilidade | axe (WCAG 2.1 A/AA) sem problemas sérios nas telas do cliente a 390 px; "Reduzir movimento" respeitado na app |

Revisão completa, com o que foi corrigido e o que está em aberto (A1–A11), em `docs/victor/qa-seguranca.md`.

---

## Instalação e execução

### Pré-requisitos

- **Node.js 20+** e **npm**
- **Git**
- (App) **Expo Go** no telemóvel, versão para o SDK 58
- (Opcional) Chrome/Chromium para `npm run shoot` e o E2E

### Web

```bash
git clone https://github.com/joissonm1/protecao-rural.git
cd protecao-rural
npm install
npm run dev          # http://localhost:3000 (landing), MSW ligado por .env.development
```

### App do agricultor

```bash
cd mobile
npm install
cp .env.example .env # opcional: os valores por defeito servem para a demo
npx expo start       # ler o QR com a câmara (iOS) ou com o Expo Go (Android)
```

Mais detalhe em `mobile/README.md`.

### Logins de demonstração

| Perfil | Entrada | Credenciais |
|---|---|---|
| Gestor | `/entrar` | `marta.ngola@nossa.demo` · `demo` |
| Operador | `/entrar` | `paulo.kiala@nossa.demo` · `demo` |
| Agricultor (com apólice) | `/cliente/entrar` | `923 456 123`; o código aparece em "Abrir a caixa de SMS (simulada)" |
| Agricultor (outros percursos) | `/cliente/entrar` | `923 456 124` a `923 456 127` (decisão 97) |
| USSD | `/ussd` | Marcar `*123#` |

### Comandos

| Comando | Descrição |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` · `npm start` | Build e servidor de produção |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm test` | Vitest |
| `npm run shoot` | Capturas a 1440 px (`PLAYWRIGHT_EXECUTABLE_PATH` opcional) |
| `npm run api:types` | Gera `src/lib/api/schema.d.ts` a partir de `$OPENAPI_URL` |
| `node scripts/e2e-cliente.mjs` | E2E do cliente (com o `dev` a correr) |
| `npm run test:contract` | Contrato front ↔ backend contra a API real (decisão 136); com `CONTRACT_MANAGER_EMAIL` e `CONTRACT_MANAGER_PASSWORD` testa também as rotas com sessão |
| `cd mobile && npm run smoke` | Percurso completo da app sobre o mock |
| `cd mobile && npm run typecheck` · `lint` · `doctor` | Verificações da app |

### Deploy (Vercel + VPS Contabo com Coolify)

| Parte | Onde | Endereço |
|---|---|---|
| Web (landing, cliente, portal, USSD) | Vercel | `https://protecao-rural.vercel.app` |
| API NestJS + PostgreSQL/PostGIS | VPS Contabo, gerida pelo Coolify (`http://13.140.175.150:8000`) | `https://api.13.140.175.150.sslip.io` (Swagger em `/docs`) |

**Web no Vercel** (Settings → Environment Variables, depois Redeploy):

| Variável | Valor |
|---|---|
| `BACKEND_URL` | `https://api.13.140.175.150.sslip.io` |
| `NEXT_PUBLIC_API_MOCKING` | `disabled` |
| `NEXT_PUBLIC_DEMO_MODE` | `true` |

O browser pede `/backend/api/v1/...` ao próprio site e o Next encaminha para `BACKEND_URL` (rewrite em `next.config.ts`), por isso não há CORS.

**API no Coolify** (aplicação Docker Compose a partir do repositório do backend, ramo `master`, ficheiro `docker-compose.coolify.yml`):
- Cada push no `master` faz deploy automático (webhook).
- Senha do Postgres, `JWT_SECRET` e senhas das contas de demonstração são geradas pelo Coolify (`SERVICE_PASSWORD_*`, em Environment Variables). Não estão em nenhum ficheiro.
- `CORS_ORIGINS=https://protecao-rural.vercel.app`.
- Base de dados sem porta aberta para fora: só a API a vê, na rede interna do Docker.
- Contas e produtos de demonstração: no Coolify, Terminal → contentor `api` → `npm run seed` (uma vez; volta a pôr os dados de demonstração).
- `sslip.io` é um domínio grátis que aponta para o IP da VPS. Com domínio próprio: registo A para `13.140.175.150`, trocar em Domains no Coolify e actualizar `BACKEND_URL` e `EXPO_PUBLIC_API_URL`.

**App iPhone/iPad:** `mobile/.env` com `EXPO_PUBLIC_API_URL=https://api.13.140.175.150.sslip.io/api/v1` e `EXPO_PUBLIC_SITE_URL=https://protecao-rural.vercel.app` antes do build de Release (as variáveis `EXPO_PUBLIC_*` ficam dentro do bundle).

---

## Variáveis de ambiente

Não há segredos: todas estas variáveis são públicas (vão para o browser ou para a app).

### Web (`.env.development`, modelo em `.env.example`)

| Variável | Por defeito | Para quê |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `/api/v1` | Base da API |
| `BACKEND_URL` | `http://localhost:4000` | Backend real para onde o Next encaminha `/backend/*`; em produção `https://api.13.140.175.150.sslip.io` |
| `NEXT_PUBLIC_API_MOCKING` | `disabled` | `enabled` liga o MSW (dados fictícios) |
| `NEXT_PUBLIC_DEMO_MODE` | `true` | `false` esconde o Modo demonstração (G9) |
| `OPENAPI_URL` | `http://localhost:3000/openapi.json` | Contrato para `npm run api:types` |

### App (`mobile/.env`, modelo em `mobile/.env.example`)

| Variável | Por defeito | Para quê |
|---|---|---|
| `EXPO_PUBLIC_API_URL` | `http://localhost:4000/api/v1` | Base da API; no telemóvel usar o IP do computador; em produção `https://api.13.140.175.150.sslip.io/api/v1` |
| `EXPO_PUBLIC_API_MOCKING` | `disabled` | `enabled` liga o backend fictício |
| `EXPO_PUBLIC_SITE_URL` | `http://localhost:3000` | Site público; em produção `https://protecao-rural.vercel.app` |

---

## Testes e verificação

| O quê | Como | Resultado |
|---|---|---|
| Tipos | `npm run typecheck` | Sem erros |
| Lint | `npm run lint` | Sem erros |
| Unitários | `npm test` (12 ficheiros) | Curva de pagamento, severidade, prémio, OTP/sessão, `safeNext`, `guardRoute`, tokens, dados v0.3 |
| E2E cliente web | `scripts/e2e-cliente.mjs` | 18/18 passos: registo → OTP → lavra → simulação → falha de pagamento → emissão → apólice → chuva → resultado → reclamação → sair |
| App | `npm run smoke` | Percurso completo + USSD |
| Visual | `npm run shoot` | Comparação com `design/screenshots/` a 1440 px |
| Acessibilidade | axe (WCAG 2.1 A/AA) | Sem serious/critical nas telas do cliente |
| Licenças | `npx license-checker-rseidelsohn@4 --production --summary` | Ver `docs/licencas.md` |

---

## Serviços externos e custos

| Serviço | Para quê | Onde | Plano | Custo |
|---|---|---|---|---|
| **GitHub** | Repositório, pull requests | `joissonm1/protecao-rural` | Gratuito | 0 Kz |
| **Vercel** | Deploy de demonstração da web | Next.js | Hobby (gratuito) | 0 Kz |
| **Contabo** (VPS) | Servidor da API NestJS e da base de dados PostgreSQL/PostGIS | `13.140.175.150` | VPS | 12 USD/mês |
| **Coolify** | Painel de deploy na VPS: build Docker Compose, domínio, HTTPS (Let's Encrypt), variáveis e logs | `http://13.140.175.150:8000` | Self-hosted (gratuito, open source) | 0 Kz |
| **sslip.io** | Nome do backend sem comprar domínio (`api.13.140.175.150.sslip.io`) | DNS | Gratuito | 0 Kz |
| **OpenStreetMap** (mosaicos `tile.openstreetmap.org`) | Mapa da lavra (C2) na web e no Android | `leaflet`, `react-native-maps` `UrlTile` | Gratuito, sob a [política de uso](https://operations.osmfoundation.org/policies/tiles/) | 0 Kz |
| **Apple Maps** | Mapa da lavra no iOS | `react-native-maps` | Incluído no iOS, sem chave | 0 Kz |
| **Expo Go** | Correr a app sem build nativo | `mobile/` | Gratuito | 0 Kz |
| **npm registry** | Dependências | `package.json` | Gratuito | 0 Kz |
| **Claude** (Anthropic) | Desenho das telas e assistência no código (ver [Uso de IA](#uso-de-inteligência-artificial)) | Fora do produto | Claude Pro, uma subscrição (só o Victor) | 20 USD/mês |

**Serviços simulados (não há chamadas reais):** Unitel Money (pagamento), envio de SMS, gateway USSD, ingestão de CHIRPS/ERA5-Land/INAMET e GGPEN. Tudo isto é servido pelo backend fictício.

**Fontes locais:** Inter e Plus Jakarta Sans vêm de `@fontsource-variable` (web) e `@expo-google-fonts` (app, empacotadas na build). O site não faz pedidos ao Google Fonts.

**Custo total do protótipo: 32 USD/mês**: 12 USD da VPS Contabo (API e base de dados) e 20 USD da subscrição Claude Pro do Victor. Todos os outros serviços usados são gratuitos.

**Para produção (estimativa, a confirmar):**
- A política da OSM não permite uso pesado em apps: será preciso um servidor de mosaicos próprio, um fornecedor pago ou uma chave Google Maps real (decisão 96).
- Vercel Pro ou alojamento próprio para a web. A API e a base de dados já estão na VPS Contabo (12 USD/mês); em produção a sério faltam domínio próprio, cópias de segurança da base de dados e talvez uma VPS maior.
- Integração real com Unitel Money, operador de SMS e USSD (custos por mensagem/sessão negociados com o operador).
- Acesso aos dados INAMET e GGPEN (a pedir; ver `docs/decisoes.md`, decisões 106–107).

---

## Fontes de dados e citações

O protótipo **não descarrega dados reais**: as séries são ilustrativas. As fontes abaixo são as que o produto usa e que cada tela identifica junto de cada valor.

| Fonte | Papel no produto | Resolução | Licença / acesso |
|---|---|---|---|
| **CHIRPS** (Climate Hazards Center, UC Santa Barbara) | Chuva principal (gatilho); v3 corrigida com estações | ~5 km, desde 1981 | Domínio público ([CHC](https://www.chc.ucsb.edu/data/chirps)) |
| **ERA5-Land** (ECMWF / Copernicus) | Confirmação independente (RN-34) | ~9 km | Licença Copernicus, via [Climate Data Store](https://cds.climate.copernicus.eu/) |
| **INAMET** (Instituto Nacional de Meteorologia e Geofísica, Angola) | Âncora: estações, fonte nacional prioritária | Estações | A pedir acesso (dados só para o desafio) |
| **GGPEN** · Tech-Agro | Evidência: NDVI, uso do solo, cultura e área; **nunca gatilho** (RN-35) | — | A pedir acesso |
| **OpenStreetMap** | Mapa base | — | Dados [ODbL](https://www.openstreetmap.org/copyright); "© OpenStreetMap" visível no mapa |

**Citações**

- Funk, C., Peterson, P., Landsfeld, M., et al. (2015). *The climate hazards infrared precipitation with stations — a new environmental record for monitoring extremes.* Scientific Data, 2, 150066. https://doi.org/10.1038/sdata.2015.66
- Muñoz-Sabater, J., Dutra, E., Agustí-Panareda, A., et al. (2021). *ERA5-Land: a state-of-the-art global reanalysis dataset for land applications.* Earth System Science Data, 13, 4349–4383. https://doi.org/10.5194/essd-13-4349-2021
- OpenStreetMap contributors. *Planet dump* e mosaicos padrão. https://www.openstreetmap.org — © OpenStreetMap contributors, ODbL 1.0.
- Copernicus Climate Change Service (C3S). *ERA5-Land hourly data from 1950 to present.* Climate Data Store. https://doi.org/10.24381/cds.e2161bac

**Imagens da landing:** `design/Mulher no Campo ao Pôr do Sol.png` (hero, cópia em `public/landing/hero.jpg`) e `public/assets/imagem.png` (secção da app, cópia em `public/landing/agricultora.jpg`), **geradas por IA** e fornecida pela equipa. Não retratam pessoas reais nem foram tiradas de um banco de imagens. Os emblemas das instituições na faixa da landing são desenhos próprios, não os logótipos oficiais; só o logótipo da NOSSA é o real. Ao reutilizar fora do hackathon, confirmar os termos da ferramenta que a gerou.

**Marcas:** "NOSSA Seguros" e o logótipo em `public/assets/` pertencem à NOSSA Seguros e são usados só no âmbito do hackathon. "Unitel Money" é marca da Unitel e aparece apenas como pagamento simulado. As cores foram tiradas dos slides do hackathon e estão por confirmar com o manual da NOSSA.

---

## Licenças das dependências

Verificado a 14/11/2026 com `npx license-checker-rseidelsohn@4`. Regra da equipa: MIT, BSD, Apache-2.0 ou ISC no código entregue; também aceites 0BSD, CC0, OFL-1.1 (fontes) e MPL-2.0 só em ferramentas de build.

- **Web:** 154 pacotes de produção. MIT (114) · ISC (21) · Apache-2.0 (6) · BSD-3-Clause (4) · OFL-1.1 (2) e outros, todos explicados.
- **App:** 531 pacotes de produção, maioria MIT.
- **Nada GPL, AGPL, Hippocratic ou sem licença** no código que vai para o browser ou para a app. `react-leaflet` foi evitado de propósito.
- Excepções aceites e explicadas: `@img/sharp-libvips-*` (LGPL, só servidor), `caniuse-lite` (CC-BY-4.0, dados de build), `lightningcss` e `axe-core` (MPL-2.0, só build/lint).

Tabelas completas em `docs/licencas.md` e `mobile/LICENCAS.md`.

---

## Equipa

| Nome | GitHub | Papel | Responsabilidades |
|---|---|---|---|
| Joisson | `joissonm1` | Líder, web Gestor/Operador, dados | Scaffold, tokens, AppShell, camada de API e mocks, telas G1–G10, O1–O2, redesign "soft" do painel, alinhamento v0.3 com o workshop GGPEN/INAMET |
| Victor Leonel | `leonel_the13` | Mobile, web do cliente, USSD | Cliente web C1–C8, simulador USSD, backend fictício partilhado (`src/mocks/cliente`), app Expo (C1–C8, demo, USSD, offline, animações, mapa OSM), QA e segurança, licenças |
| Paulo | — | Backend NestJS, dados | Contrato OpenAPI v0.1 e API real (por ligar), ingestão das fontes |
| Carlos | — | Pitch e documentação | Apresentação, revisão do design e da documentação |

---

## Gestão do projecto

- **Calendário:** Hackathon ITEL 2026, Novembro de 2026. Conversa de design 10–13/11, workshop GGPEN/INAMET a 14/11, OpenAPI v0.1 a 16/11, v0.3 a 19/11.
- **Ramos:** `main` (integração), `feat/<código-da-tarefa>` por tarefa (ex.: `feat/FE-G-v03-workshop`, `feat/victor`), integração por pull request.
- **Decisões:** cada ambiguidade das telas fica em `docs/decisoes.md` (114 decisões, com autor).
- **Definição de feito:** `npm run typecheck && npm run lint` e comparação com a captura a 1440 px.
- **Convenções:** `docs/conventions.md`. Português de Angola com a ortografia das telas ("activa", "excepções", "Protecção"); códigos `RN-xx` junto de cada decisão; estados com `StatusBadge` (ícone + palavra).

---

## Uso de inteligência artificial

Só o Victor tinha uma subscrição paga (**Claude Pro**, 20 USD/mês, o único custo do projecto). Usou **Claude (Anthropic)** em duas formas:

- **Claude (web), conversa "Ideia de projeto de grupo" (10–13/11/2026):** desenho do produto e das telas de referência ([canvas de design](https://claude.ai/artifact/8hdj67KFNkCcKuv2kA2oWE#page-92af2320fb51), copiadas para `design/screens/*.dc.html`), a partir das regras do regulamento e dos slides do hackathon. Resumo em `docs/victor/contexto.md`.
- **Claude Code (assistente no terminal):** implementação assistida das telas a partir do design, testes, revisão de segurança e acessibilidade (`docs/victor/qa-seguranca.md`), verificação de licenças e documentação (incluindo este README). As instruções que o assistente segue estão em `CLAUDE.md` e `mobile/AGENTS.md`.

- **Imagem do hero da landing:** gerada por IA (ver [Fontes de dados e citações](#fontes-de-dados-e-citações)).

Regras que mantivemos:
- As decisões de produto (limiares, prémio, fontes, regras `RN-xx`) vêm do regulamento, do workshop e da equipa, não da IA.
- Cada ambiguidade resolvida fica registada com autor em `docs/decisoes.md`.
- Nenhum código entra sem `typecheck`, `lint`, testes e revisão humana no pull request.
- Nenhum dado pessoal real nem segredo foi partilhado com a ferramenta.

---

## Referências

### Produto e dados
- [CHIRPS · Climate Hazards Center](https://www.chc.ucsb.edu/data/chirps)
- [ERA5-Land · Copernicus Climate Data Store](https://cds.climate.copernicus.eu/)
- [INAMET Angola](https://www.inamet.gov.ao/)
- [OpenStreetMap: copyright e licença](https://www.openstreetmap.org/copyright) · [política de uso dos mosaicos](https://operations.osmfoundation.org/policies/tiles/)
- [Canvas de design da plataforma](https://claude.ai/artifact/8hdj67KFNkCcKuv2kA2oWE#page-92af2320fb51)
- Documentação interna: `docs/SPEC.md`, `docs/DECISIONS.md`, `docs/guia-das-telas.md`, `docs/skills/protecao-rural-design.md`

### Web
- [Next.js](https://nextjs.org/docs) · [React](https://react.dev/) · [TypeScript](https://www.typescriptlang.org/docs/)
- [Tailwind CSS v4](https://tailwindcss.com/docs) · [shadcn/ui](https://ui.shadcn.com/docs) · [Radix UI](https://www.radix-ui.com/primitives/docs)
- [TanStack Query](https://tanstack.com/query/latest) · [openapi-fetch](https://openapi-ts.dev/openapi-fetch/) · [openapi-typescript](https://openapi-ts.dev/)
- [MSW](https://mswjs.io/docs/) · [Zustand](https://zustand.docs.pmnd.rs/) · [Recharts](https://recharts.org/) · [Leaflet](https://leafletjs.com/reference.html) · [Lucide](https://lucide.dev/)
- [Vitest](https://vitest.dev/) · [Playwright](https://playwright.dev/docs/intro)

### App
- [Expo](https://docs.expo.dev/) · [Expo Router](https://docs.expo.dev/router/introduction/) · [React Native](https://reactnative.dev/docs/getting-started)
- [react-native-maps](https://github.com/react-native-maps/react-native-maps) · [expo-secure-store](https://docs.expo.dev/versions/latest/sdk/securestore/)

### Segurança e acessibilidade
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/) · [WCAG 2.1](https://www.w3.org/TR/WCAG21/) · [axe-core](https://github.com/dequelabs/axe-core)

---

## Licença

**Por decidir pela equipa.** O código ainda não declara licença (`"private": true`, sem ficheiro `LICENSE`), por isso, até haver decisão, todos os direitos ficam reservados à equipa. Propostas em cima da mesa: MIT, ou "todos os direitos reservados à equipa/NOSSA Seguros" (ver `docs/licencas.md` e `docs/victor/qa-seguranca.md`, A9).

---

<div align="center">

**Protecção Rural · Hackathon NOSSA Seguros · ITEL 2026**

*Cunene · Luanda · 2026*

</div>
