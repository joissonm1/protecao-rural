# CLAUDE.md — Protecção Rural (Hackathon NOSSA Seguros · ITEL 2026)

Instruções para o Claude Code neste repositório. Lê também `docs/SPEC.md` (o que construir) e `docs/DECISIONS.md` (porque é assim). Se este ficheiro e o SPEC discordarem, o SPEC manda no comportamento da UI e este ficheiro manda nas convenções de código.

## O projecto em 30 segundos

Plataforma de **seguro paramétrico agrícola**: o agricultor adere, a plataforma mede a chuva acumulada por satélite e por uma fonte de confirmação, e paga automaticamente quando o valor passa um limite. Não há peritagem.

- **Piloto:** seca · massango · Cunene (municípios de Ombadja e Cuanhama) · campanha 2026/27.
- **Desde 19/11:** a plataforma é **parametrizável**. Cultura, região e **direcção do risco** (seca = chuva abaixo do limite; excesso = chuva acima do limite) são parâmetros do produto. O excesso de chuva entra como «produto B» por configuração, não por código novo.
- **Perfis:** Cliente (agricultor), Gestor NOSSA, Operador. Mais um canal USSD/SMS simulado.
- **Calendário:** protótipo entregue a **21/11**; feedback de 22 a 26/11; hackathon de 53 h de **27 a 29/11**, com a entrega final no domingo às 13:00.

## Stack

| Camada                                         | Tecnologia                                                         |
| ---------------------------------------------- | ------------------------------------------------------------------ |
| API                                            | NestJS 10 + TypeScript (Node 20), class-validator, @nestjs/swagger |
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
2. **Os textos dependem da direcção do risco.** Nunca escrevas «se chover menos de…» directamente: usa os helpers de `shared/copy/` (ver SPEC §3.3), que escolhem «abaixo/acima» a partir de `product.riskDirection`.
3. **Indicador ≠ decisão.** Durante a época mostra «até hoje choveu X mm; o limite é T mm». «Vai receber Y Kz» só aparece depois de a janela ser avaliada pela API.
4. **Tipos gerados do OpenAPI** (`/openapi.json` → `shared/`). Ninguém inventa campos; enquanto uma rota não existir, usa um mock com o mesmo formato.
5. **Dinheiro:** Kz inteiros, arredondamento por defeito (`ROUND_DOWN`), `decimal.js`. Mostra com espaço fino nos milhares: `5 160 Kz`.
6. **Datas:** UTC na API; na UI em hora de Angola, `dd/mm/aaaa`.
7. **Erros da API:** `{ "code", "message", "rule" }`. O cliente vê `message`; o portal vê também `rule` (RN-xx).
8. **Protecção de rotas** no frontend **e** na API: `/gestor/*` só G, `/operador/*` só O, rotas do cliente só C.
9. **Sem credenciais no código.** Só `.env.example` no repositório.
10. **Dados fictícios e simulados** sempre marcados («Dados de demonstração», faixa SIMULADO). Nunca apresentar como estatísticas da NOSSA.

## Design system (resumo; detalhe no SPEC §2)

Tokens em `shared/tokens.ts`, exportados para `web/tailwind.config.ts` e para o tema do Expo.

```ts
export const colors = {
  primary: {
    DEFAULT: "#003573",
    hover: "#002A5C",
    tint: "#DBE7F6",
    deep: "#00183A",
    ink: "#00112B",
  },
  accent: { DEFAULT: "#00C800", tint: "#E3FAE5" }, // #00C800 só sobre azul ou como ícone; nunca texto sobre branco
  secondary: "#2F6B3A", // verde massango: lavra, cultura
  bg: "#F3F8FB",
  surface: "#FFFFFF",
  border: "#D5DEE8",
  borderStrong: "#7A8594",
  text: { DEFAULT: "#1F3047", muted: "#5B6676", onDark: "#C9D8EE" },
  success: { DEFAULT: "#12803C", tint: "#E3FAE5" },
  warning: { DEFAULT: "#B54708", tint: "#FEF3E2" },
  error: { DEFAULT: "#B42318", tint: "#FDECEA" },
  info: { DEFAULT: "#1D63C7", tint: "#E8F1FC" },
  chart: {
    rain: "#2B7BD8",
    normal: "#8A97A8",
    trigger: "#B54708",
    exit: "#B42318",
  },
};
export const fonts = {
  display: '"Plus Jakarta Sans", Inter, sans-serif',
  body: "Inter, system-ui, sans-serif",
};
export const radius = { card: 12, control: 10, pill: 999, hero: 20 };
export const space = [4, 8, 12, 16, 24, 32, 48, 64];
```

- Números em `font-variant-numeric: tabular-nums`.
- Estados sempre com **ícone + palavra**, nunca só cor.
- Foco visível: anel de 2 px `#1D63C7` com 2 px de afastamento.
- Áreas de toque ≥ 48 px no cliente, ≥ 40 px no portal.
- Ícones: `lucide-react` / `lucide-react-native`, traço 1,75.

## Língua

Português de Angola com a grafia da equipa: _protecção, activação, actividade, excepção, acção, actualização_. Com o agricultor usa «você» e frases curtas. Vocabulário fixo: **lavra**, **prémio**, **capital seguro**, **apólice**, **indemnização**, **patrocinador**, **cooperativa**; **limite** para o agricultor e **limiar de activação/saída** no portal. Os textos vivem em `shared/copy/pt-AO.ts`, não espalhados pelos componentes.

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
- Não escrever regras de negócio no frontend além da pré-visualização do simulador, que tem de usar a mesma fórmula da API (SPEC §3.2).

## Estado actual do repositório (actualizar a cada entrega)

- A estrutura acima é o alvo. Hoje: web Next.js na raiz (`src/`), app Expo em `mobile/`, API simulada com MSW (`src/mocks`); comandos com `npm` (ver `README.md`).
- Feito: landing pública (`/`), portal Gestor G1–G10 e Operador O1–O2, cliente web C1–C8, USSD, app Expo (C1–C8, lavras, introdução, perfil).
- Decisões de implementação: `docs/decisoes.md` (1–114). Decisões de produto: `docs/DECISIONS.md` (D-001…D-020).

