# CLAUDE.md — Protecção Rural (Hackathon NOSSA Seguros · ITEL 2026)

Instruções para o Claude Code neste repositório. Lê também `docs/SPEC.md` (o que construir) e `docs/DECISIONS.md` (porque é assim). Se este ficheiro e o SPEC discordarem, o SPEC manda no comportamento da UI e este ficheiro manda nas convenções de código.

**Regras de negócio:** vêm do repositório do backend, ao lado deste: `../protecao-rural-backend/` (`AGENTS.md`, `docs/01`–`08`, `11`, `12`, `TAREFAS-e-rotas.md`; motor em `shared/engine/`). Em caso de dúvida sobre uma regra RN-xx, uma fórmula, um enum ou um nome de campo, o backend manda (D-021).

## O projecto em 30 segundos

Plataforma de **seguro paramétrico agrícola**: o agricultor adere, a plataforma mede a chuva acumulada por satélite e por uma fonte de confirmação, e paga automaticamente quando o valor passa um limite. Não há peritagem.

- **Piloto (desde 19/12):** seca · milho, batata-doce e feijão · Cuanza Sul (Cela, Amboim, Mussende, a 20 km das estações de referência) · campanha 2026/27. Limites em % da chuva normal da estação (Anexo A.5). Icolo e Bengo aberto desde 20/12 (Quiminha e Zango, excesso de chuva para mandioca, banana e citrinos, decisão 176).
- **Desde 19/11:** a plataforma é **parametrizável**. Os 8 parâmetros do INAMET (região, cultura, calendário, ciclo, fases, risco, índice, fase sensível), a zona climática (R1–R7) e a **direcção do risco** (`SECA` = chuva abaixo do limite; `EXCESSO` = acima; `AMBOS` = dois limites) são parâmetros do produto. O excesso de chuva entra como «produto B» por configuração, não por código novo.
- **Desde 21/11 (backend):** a chuva que decide é a **fonte combinada nacional** (estação INAMET ou CHIRPS v3 corrigido), confirmada pelo ERA5-Land; há **pagamento antecipado garantido** (RN-95), **recibo verificável** (RN-96, página pública `/verificar`) e **segunda opinião** que só sinaliza ao Operador (RN-85).
- **Perfis:** Cliente (agricultor), Gestor NOSSA, Operador. Mais um canal USSD/SMS simulado.
- **Calendário:** protótipo entregue a **21/11**; feedback de 22 a 26/11; hackathon de 53 h de **27 a 29/11**, com a entrega final no domingo às 13:00.

## Stack

| Camada                                         | Tecnologia                                                         |
| ---------------------------------------------- | ------------------------------------------------------------------ |
| API                                            | NestJS 10 + TypeScript (Node 20), class-validator, @nestjs/swagger — repositório `../protecao-rural-backend`, rotas em `/api/v1`, Swagger em `/docs` |
| Dados                                          | PostgreSQL 16 + PostGIS, Prisma                                    |
| Auth                                           | @nestjs/jwt + Passport, argon2, @nestjs/throttler                  |
| Dinheiro                                       | `decimal.js`, nunca `number`                                       |
| Web (landing, cliente, gestor, operador, USSD) | Next.js (App Router) + TypeScript + Tailwind, Recharts, Leaflet    |
| Mobile (cliente)                               | Expo (React Native) + TypeScript                                   |
| PDF                                            | pdfmake                                                            |
| Testes                                         | Jest + Supertest (API)                                             |
| Execução                                       | Docker Compose                                                     |

## Estrutura

```
protecao-rural/
├── api/        NestJS: src/modules/<módulo>/, prisma/, test/
├── web/        Next.js: app/(site) landing · app/(cliente) · app/gestor · app/operador · app/ussd
├── mobile/     Expo: app do agricultor
├── shared/     tipos gerados do OpenAPI · tokens de design (tokens.ts) · textos (copy/)
├── data/       raw/ (não versionado) · replay/ · notebooks/
└── docs/       SPEC.md · DECISIONS.md · documentos 00–10
```

## Regras que não se negociam

1. **Nenhum valor do produto escrito no código da UI.** Limiares, janela, capital, taxa, subsídio, cultura, região e direcção do risco vêm sempre da API (`/products/active`, `/quotes`, `/policies/{id}`). Os números do SPEC são dados de exemplo.
2. **Os textos dependem da direcção do risco.** Nunca escrevas «se chover menos de…» directamente: usa os helpers de `shared/copy/` (ver SPEC §3.3), que escolhem «abaixo/acima» a partir da direcção (`SECA | EXCESSO | AMBOS`).
3. **Indicador ≠ decisão.** Durante a época mostra «até hoje choveu X mm; o limite é T mm». «Vai receber Y Kz» só aparece depois de a API decidir: avaliação da janela **ou** adiantamento garantido registado (`phase = ADVANCE`, RN-95). O ecrã nunca prevê, com uma única excepção: o bloco «Previsão» (chuva esperada até ao fim da época, RN-85, decisão 175), sempre com a etiqueta «Previsão» e o aviso da API de que o pagamento sai da chuva medida.
4. **Linguagem simples em duas camadas (RN-89).** Frase simples (`summary`) + «Ver cálculo» (`calculation`). No ecrã do cliente (web, app, USSD, SMS) são **proibidas** as palavras «limiar», «indicador», «sinistro» e «evento».
5. **Tipos gerados do OpenAPI** (`/openapi.json` → `shared/`). Ninguém inventa campos; enquanto uma rota não existir, usa um mock com o mesmo formato.
6. **Dinheiro:** Kz inteiros, arredondamento por defeito (`ROUND_DOWN`), `decimal.js`. Mostra com espaço fino nos milhares: `5 160 Kz`.
7. **Datas:** UTC na API; na UI em hora de Angola, `dd/mm/aaaa`.
8. **Erros da API:** `{ "code", "message", "rule" }`. O cliente vê `message`; o portal vê também `rule` (RN-xx).
9. **Protecção de rotas** no frontend **e** na API: `/gestor/*` só G, `/operador/*` só O, rotas do cliente só C (na API: `MANAGER`, `OPERATOR`, `CLIENT`).
10. **Sem credenciais no código.** Só `.env.example` no repositório. Séries brutas do INAMET nunca em páginas públicas nem em exemplos (licença só para o desafio).
11. **Dados fictícios e simulados** sempre marcados («Dados de demonstração», faixa SIMULADO). Nunca apresentar como estatísticas da NOSSA.

## Design system (resumo; detalhe no SPEC §2)

Tokens em `shared/tokens.ts`, exportados para `web/tailwind.config.ts` e para o tema do Expo.

```ts
// Decisão 156: cores da NOSSA com o verde à frente (verde, azul, branco). Fonte: src/app/globals.css e src/lib/tokens.ts; app: mobile/src/theme/colors.ts.
export const colors = {
  primary: { DEFAULT: "#3B7A16", hover: "#2F6512", tint: "#EAF3DC", deep: "#143057", ink: "#0C1F3A" }, // deep = azul-marinho do logótipo
  accent: "#9AC93E", // verde-lima do logótipo: sobre azul ou como fundo, com texto azul (#143057); nunca texto sobre branco
  bg: "#F5F8F3", surface: "#FFFFFF", border: "#D5DFD0",
  text: { DEFAULT: "#143057", muted: "#4D5F78", onDark: "#EEF5E6" },
  success: "#12803C", warning: "#B54708", error: "#B42318", info: "#1D63C7",
  chart: { rain: "#2B7BD8", normal: "#8A97A8", trigger: "#B42318" },
};
export const fonts = {
  display: '"Bricolage Grotesque Variable", system-ui, sans-serif',
  body: '"Atkinson Hyperlegible Next Variable", system-ui, sans-serif',
};
```

- Números em `font-variant-numeric: tabular-nums`.
- Estados sempre com **ícone + palavra**, nunca só cor.
- Foco visível: anel de 2 px `#1D63C7` com 2 px de afastamento.
- Áreas de toque ≥ 48 px no cliente, ≥ 40 px no portal.
- Ícones: `lucide-react` / `lucide-react-native`, traço 1,75.

## Língua

Português de Angola com a grafia da equipa: _protecção, activação, actividade, excepção, acção, actualização_. Com o agricultor usa «você» e frases curtas. Vocabulário fixo: **lavra**, **prémio**, **capital seguro**, **apólice**, **indemnização**, **adiantamento**, **patrocinador**, **cooperativa**; **limite** para o agricultor e **limiar de activação/saída** no portal; níveis **leve, moderada, severa, máxima**. «Sinistro» e «evento» só no portal. Os textos vivem em `shared/copy/pt-AO.ts`, não espalhados pelos componentes.

## Acessibilidade (mínimo para aceitar um PR)

- Contraste AA: texto ≥ 4,5:1, elementos gráficos ≥ 3:1.
- `<button>`, `<a href>`, `<label>` reais; nada de `onClick` em `div`.
- `aria-label` em botões só com ícone; gráficos com `role="img"` e descrição textual.
- `prefers-reduced-motion`: desliga o escudo 3D, a faixa de texto e as contagens animadas.

## Como trabalhar

- Ramos `feat/<código-da-tarefa>` (ex.: `feat/FE-C-05`), PR pequeno, revisto por outra pessoa no mesmo dia; `main` sempre a funcionar.
- Cada ecrã referencia o seu código (C3, G5…) no nome do componente ou da rota e as regras RN-xx que aplica num comentário curto.
- Antes de criar um componente, procura em `web/components/ui/`; os componentes são partilhados entre landing, cliente e portal.
- Ao mudar uma regra do produto, actualiza `docs/DECISIONS.md` com uma entrada nova.

## Comandos

```bash
docker compose up -d            # API + Postgres/PostGIS + web
pnpm --filter web dev           # Next.js em http://localhost:3000
pnpm --filter mobile start      # Expo
pnpm --filter api test          # Jest + Supertest
pnpm gen:api                    # gera os tipos de shared/ a partir de /openapi.json
```

(Ajusta os comandos se o repositório usar npm ou yarn.)

## O que NÃO fazer

- Não implementar pagamentos reais nem integração real com operadora ou banco.
- Não usar WebGL/Three.js para o escudo da landing: é CSS 3D (DECISIONS D-011).
- Não mostrar o produto de excesso de chuva como activo enquanto a API não o publicar.
- Não usar gradientes, botões pílula, emojis como ícones, travessões no texto, contadores animados, avaliações ou métricas inventadas, nem selos «feito com IA» (D-030). Animações curtas (≤ 0,45 s), sem ciclos, desligadas com `prefers-reduced-motion`.
- Não prometer o que o protótipo não faz (lojas, pagamentos reais, «site oficial da NOSSA»). Não inventar dados da empresa (NIF, morada, contactos).
- Não acrescentar scripts de análise, publicidade ou rastreio; se um dia forem precisos, actualizar `/cookies` e pedir consentimento antes.
- Não deixar a segunda opinião (IA) mudar valores: só abre excepção para o Operador (RN-85), que também não altera valores (RN-82).
- Não escrever regras de negócio no frontend além da pré-visualização do simulador, que tem de usar a mesma fórmula da API (SPEC §3.2).

## Estado actual do repositório (actualizar a cada entrega)

- A estrutura acima é o alvo. Hoje: web Next.js na raiz (`src/`), app Expo em `mobile/`, API simulada com MSW (`src/mocks`); comandos com `npm` (ver `README.md`).
- Feito: landing pública (`/`), portal Gestor G1–G10 e Operador O1–O2, cliente web C1–C8, USSD, app Expo (C1–C8, lavras, introdução, perfil).
- **Deploy (decisão 134):** web no Vercel em `https://protecao-rural-lilac.vercel.app` (projecto na conta do Victor, sem Git ligado: publica-se com `npx vercel --prod` a partir da raiz; `BACKEND_URL` aponta para a API; o antigo `protecao-rural.vercel.app` já não se usa); API + Postgres numa VPS Contabo (12 USD/mês) gerida pelo Coolify, em `https://api.13.140.175.150.sslip.io`, a partir de `docker-compose.coolify.yml` do backend. A app usa essa API nos builds de iPhone/iPad (`mobile/.env`).
- **Ligado ao backend real** (`../protecao-rural-backend`, porta 4000) pelo gateway `src/lib/api/gateway/` (decisão 121): web pelo rewrite `/backend`, app por `EXPO_PUBLIC_API_URL`. Mocks MSW só com `NEXT_PUBLIC_API_MOCKING=enabled` (testes). Sem faixas de teste no ecrã. O OpenAPI do backend não tem esquemas de resposta, por isso os tipos continuam em `src/types`.
- Alinhado com o backend a 21/11 (decisões 115–116): enums (`ENCERRADA`/`CANCELADA`, `SEM_EVENTO`), níveis com nome no C3, adiantamento no C7, textos por direcção em `src/lib/copy/direction.ts` (web, app, USSD, SMS; é o «`shared/copy/`» da regra 2 enquanto não existir a pasta `shared/`), curva do excesso, G3 com direcção e 8 parâmetros INAMET, G5 com δ em mm, fase e recibo, landing. Página pública `/verificar` (RN-96, decisão 123) com botões de recibo no G5 e no C7 (web). Duas camadas da API (frase simples e «Ver cálculo») em C3, C5 e C7, web e app (decisão 124). Área segura no iPhone (decisão 125) e notificações locais na app (decisão 126; push real precisa de backend e conta Apple paga). PDF oficial da apólice gerado pelo backend, na web (C5, G4) e na app (decisão 128). App universal (iPhone e iPad), com o conteúdo numa coluna central no iPad (decisão 129). Identidade da app: ilustrações e ícones próprios em SVG, barra de separadores nova e cartões mais leves (decisão 130); Face ID para abrir a app (decisão 131). Informação legal e Contactar dentro da app, dicas no Início, a passar sozinhas (decisões 132–133; textos legais partilhados em `src/lib/legal`). iPad com letra maior e coluna larga, também na horizontal (135, 139); teste de contrato `npm run test:contract` (136); código por SMS simulado, avisos lidos no servidor, corrigir o nome e G11 Novidades no carrossel da app (138). Landing de volta à versão anterior à 148 com fotografias reais e os logótipos oficiais no carrossel (157–158); Cunene e Huíla abertas, cada uma com o seu produto (159); USSD com a conta do seed, ecrãs de erro da app e chaves no Vercel (160); revisão das telas da app e animações da landing (164); certificado da apólice de 1 página na web e na app (166); recibo verificável na app (167); assistente novo na landing, no cliente e na app (168); animações (169); painel do Gestor mais visual (170). Viragem para o Cuanza Sul na web e na app (174): cobertura pelas estações de referência (20 km), cultura e época escolhidas pelo agricultor, limites em % da normal (Anexo A.5), decomposição do prémio; Icolo e Bengo aberto (176); o Cunene saiu. Previsão até ao fim da época no cliente (Início, web e app), G2, G4, G7 e O2 (175). Por fazer: `AMBOS` completo; novidades também no Início da web do cliente.
- Em aberto: app Expo congelada pelo doc 09 (A9) vs. landing com as lojas (D-029); taxa limitada vs. bloqueada (D-028).
- Páginas legais em `src/app/(legal)` (privacidade, termos, reembolso, cookies, acessibilidade) e aviso de cookies em `src/components/shared/cookie-notice.tsx` (D-030).
- Documentação do front: `docs/README.md` (índice, documentos 01–08, mapa dos 12 entregáveis); documentos antigos em `docs/arquivo/`. Decisões de implementação: `docs/decisoes.md` (1–198). Decisões de produto: `docs/DECISIONS.md` (D-001…D-030).

