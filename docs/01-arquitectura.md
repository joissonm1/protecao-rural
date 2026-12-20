# 01 · Arquitectura do front-end

Âmbito: a web Next.js e a app Expo deste repositório. A arquitectura da API, da base de dados e do pipeline de dados está nos docs 03 e 11 do backend.

## 1. Visão geral

```mermaid
graph TB
    subgraph Utilizadores
        AG[Agricultor]
        GE[Gestor NOSSA]
        OP[Operador]
        PU[Público]
    end
    subgraph "Front (este repositório)"
        WEB[Web Next.js 15<br/>landing · área do agricultor · portal · USSD · /verificar]
        APP[App Expo SDK 58<br/>iPhone e iPad]
        HK[Hooks TanStack Query<br/>src/lib/api/hooks]
        GW[Gateway<br/>src/lib/api/gateway]
    end
    subgraph "Backend (protecao-rural-backend)"
        API[NestJS /api/v1]
    end
    AG --> WEB & APP
    GE & OP --> WEB
    PU --> WEB
    WEB --> HK --> GW
    APP --> GW
    GW -->|web: rewrite /backend · BACKEND_URL| API
    GW -->|app: EXPO_PUBLIC_API_URL| API
```

- **Um só front para todos os perfis.** A mesma aplicação Next.js serve a landing pública, a área do agricultor, o portal do Gestor e do Operador, o simulador USSD e o verificador de recibos.
- **A app partilha o código do domínio com a web.** A app importa de `src/` (via `@shared/…`) o gateway, os tipos, os textos por direcção do risco, a formatação e a geometria da lavra. Só os ecrãs e os componentes nativos são próprios.
- **Nenhum valor do produto vive no front.** Limites, capital, taxa, subsídio, cultura, região e direcção do risco vêm sempre da API.

## 2. Tecnologias

| Camada | Tecnologia | Porquê |
|---|---|---|
| Web | Next.js 15 (App Router), React 19, TypeScript 5 | Um projecto para todas as superfícies, rotas protegidas no servidor |
| Estilo | Tailwind CSS 4, tokens em `src/lib/tokens.ts` | Mesmas cores na web e na app (decisão 156) |
| Dados | TanStack Query 5, openapi-fetch | Cache, estados de carregamento e erro uniformes |
| Estado local | Zustand | Sessão e relógio da demonstração |
| Mapas | Leaflet (web), react-native-maps (iOS) | Lavra, contorno e zonas de 20 km |
| Gráficos | Recharts, ECharts (painel de precipitação do G2) | Chuva, curva de pagamento, carteira |
| App | Expo SDK 58, React Native 0.88, expo-router | iPhone e iPad com um só código |
| Testes | Vitest | Ver [05](05-testes.md) |
| Alojamento | Vercel (web) | Ver [07](07-continuidade.md) |

Licenças de cada dependência: [licencas.md](licencas.md) e [`mobile/LICENCAS.md`](../mobile/LICENCAS.md).

## 3. Pastas

```text
src/
├── app/                 rotas Next.js (ver 02)
│   ├── page.tsx           landing
│   ├── (auth)/entrar      login do Gestor e do Operador
│   ├── (cliente)/         área do agricultor: entrada, lavra, simular, adesão, apólices, avisos
│   ├── gestor/ operador/  portal (AppShell com menu lateral)
│   ├── ussd/ verificar/   simulador USSD e verificador público de recibos
│   └── (legal)/           privacidade, termos, reembolso, cookies, acessibilidade
├── features/            um módulo por ecrã ou grupo de ecrãs (landing, cliente, dashboard, product, claims…)
├── components/
│   ├── ui/                primitivos (Button, Card, Dialog, Table…)
│   ├── shared/            AppShell, BrandMark, BackHome, tabelas e cabeçalhos partilhados
│   └── domain/            gráfico da chuva, curva de pagamento, evidência das fontes, previsão
├── lib/
│   ├── api/               cliente HTTP, hooks, chaves de cache, gateway
│   ├── copy/              textos que dependem da direcção do risco (direction.ts) e explicações
│   ├── geo/               estações de referência (coverage.ts) e contorno da lavra (outline.ts)
│   ├── legal/             textos legais partilhados com a app
│   └── format.ts          Kz, mm e datas em hora de Angola
├── stores/              sessão (Zustand)
├── types/               tipos do contrato (api.ts, cliente.ts)
├── mocks/               MSW e backend fictício, só para testes
└── middleware.ts        guarda de rotas por perfil
mobile/
├── src/app/             ecrãs expo-router (entrada, separadores Início, Apólice, Avisos)
├── src/components/      componentes nativos (FarmMap, CapitalSelector, ícones)
├── src/api/             transporte HTTP para o gateway partilhado
└── ios/                 projecto Xcode gerado (prebuild)
```

## 4. Como um ecrã obtém dados

1. O ecrã chama um hook de `@/lib/api` (por exemplo `usePolicies`, `useStationPrecipitation`).
2. O hook chama `api.GET("/rota")` com o contrato do front (`src/lib/api/schema.d.ts`).
3. O gateway (`src/lib/api/gateway/index.ts`) encontra a rota, chama uma ou mais rotas do backend e converte a resposta para os tipos de `src/types`.
4. Na web o pedido sai por `/backend/*`, que o Next reencaminha para `BACKEND_URL` (sem CORS). Na app sai directamente para `EXPO_PUBLIC_API_URL`.

Detalhe em [03 · Camada de dados](03-camada-de-dados.md).

## 5. Segurança no front

| Medida | Onde |
|---|---|
| Rotas por perfil (`/gestor/*` só Gestor, `/operador/*` Operador e Gestor, área do agricultor só cliente) | `src/middleware.ts` e `src/lib/route-guard.ts`, com testes. **A API valida sempre também**: o front só esconde |
| Sessão de 30 min sem actividade no portal | `AppShell` |
| Token da app no `expo-secure-store`, Face ID opcional | `mobile/src/api/secure-storage.ts`, `mobile/src/lib/biometric.ts` |
| Redireccionamentos só para o próprio site | `safeNext` (com testes) |
| Cabeçalhos `nosniff`, `X-Frame-Options: DENY`, `frame-ancestors 'none'`, `Referrer-Policy`, `Permissions-Policy` | `next.config.ts` |
| Sem segredos no repositório; só `.env.example` | Verificado a 20/12 (ver [05](05-testes.md)) |
| Séries brutas do INAMET nunca no front; o G2 usa os resumos tratados por estação, só para o Gestor | Decisões 193 e 199 |
| Sem rastreio nem publicidade; só armazenamento necessário | `/cookies` |

## 6. Ambientes

| Ambiente | Web | API |
|---|---|---|
| Produção (demo) | https://protecao-rural-lilac.vercel.app | https://api.13.140.175.150.sslip.io |
| Local | `npm run dev` (porta 3000) | Backend local na porta 4000, ou a de produção com `BACKEND_URL` |
| Testes | Vitest com MSW (`NEXT_PUBLIC_API_MOCKING=enabled`) | Backend fictício em `src/mocks` |

Variáveis de ambiente: [`../README.md`](../README.md#variáveis-de-ambiente).
