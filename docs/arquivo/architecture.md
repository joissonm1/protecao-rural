# Arquitectura

Portal web do Gestor e do Operador do seguro de seca (Protecção Rural). Fonte: doc 10 (TAREFAS-e-rotas) §3.3–3.4 e telas em `design/screens/`.

## Âmbito
- Implementar só Gestor (G1–G9) e Operador (O1–O2).
- Não mexer em `src/app/(cliente)/` nem em `src/app/ussd/`: reservados para o Victor.

## Rotas
| Rota | Tela | Perfil |
|---|---|---|
| `/` | Landing pública (SPEC §5; decisões 109, 111–113). Anuncia a app (Google Play/App Store) e o USSD, não o login web do cliente | público |
| `/entrar` | G1 Login comum, redirecciona por perfil | público |
| `/gestor/entrar` | redirecciona para `/entrar` | — |
| `/gestor` | G2 Painel | G |
| `/gestor/produto` | G3 Produto e versões | G |
| `/gestor/carteira` · `/[id]` | G4 lista + painel lateral · página | G |
| `/gestor/carteira/stress` | G10 Carteira em stress (v0.3, desejável) | G |
| `/gestor/sinistros` · `/[id]` | G5 lista + painel lateral · página | G |
| `/gestor/pagamentos` | G6 | G |
| `/gestor/fontes` | G7 | G |
| `/gestor/auditoria` | G8 | G |
| `/gestor/demo` | G9 (esconder com `NEXT_PUBLIC_DEMO_MODE=false`) | G |
| `/operador` | O1 Fila de excepções | O (G também, decisão 14) |
| `/operador/casos/[id]` | O2 Caso e decisão | O |
| `/operador/sinistros` · `/[id]` | G5 em modo leitura | O |

## Pastas
```
src/app/page.tsx           landing pública (src/features/landing: copy, live, motion, brand)
src/app/icon.png           ícone do site = símbolo da NOSSA (+ apple-icon.png)
src/app/(auth)/            layout do login (sem sidebar) + /entrar
src/app/gestor/(portal)/   layout com AppShell roles={["G"]} + páginas G2–G9
src/app/operador/(portal)/ layout com AppShell roles={["O","G"]} + O1, O2, sinistros
src/components/ui/         primitivos (estilo shadcn): Button, Badge, Card, Input, Select, Textarea, Field, Alert, Table, Dialog
src/components/domain/     RainChart, DecisionOptions, PayoutCurve (+ payout.ts), SourceEvidenceCard, Timeline (domínio, 2+ telas)
src/components/shared/     AppShell, Sidebar, DemoBand, BrandMark, PageHeader, StatCard, StatusBadge, RuleTag, HashText, Pagination, SearchField, ClaimsTable
src/features/<módulo>/     componentes de cada tela: auth, dashboard, product, portfolio, claims, payments, sources, audit, demo, exceptions (O1/O2, inclui Tabs)
src/lib/api/               cliente openapi-fetch, query keys, hooks TanStack Query
src/lib/format.ts          Kz, mm, datas em hora de Angola
src/lib/                   também: use-list-params (search params), csv, route-guard (+ middleware.ts), demo-mode, tokens, utils (cn)
src/stores/                Zustand: session, demo-clock
src/middleware.ts          guarda de rotas por perfil (cookie pr_role)
src/types/                 tipos do contrato (manuais até 16/11)
src/mocks/                 MSW: constants, data, handlers, browser
design/screens/            telas de referência (.dc.html)
design/screenshots/        capturas PNG das telas
```

## Fluxo de um pedido
Tela → hook em `@/lib/api` → `api` (openapi-fetch) → `/api/v1/...` → MSW (dev) ou API NestJS.

A API NestJS vive em `../protecao-rural-backend` (monólito modular + motor puro `shared/engine` + pipeline Python offline; Swagger em `/docs`). Os tipos de `src/types/` são manuais e seguem os nomes do motor (D-027) até se gerar `src/lib/api/schema.d.ts` do `openapi.json` dele (`npm run api:types`). Rotas novas do backend com ecrã previsto: `GET /policies/{id}/explanation` (duas camadas), `POST /public/verify-receipt` (`/verificar`, ainda só no doc 11), `GET /catalog/products`, `POST /policies/cooperative-enroll`.

## Protecção de rotas
- `src/middleware.ts` lê o cookie `pr_role` e bloqueia o perfil errado.
- `AppShell` renova a sessão em cada navegação e manda para `/entrar` após 30 min sem actividade.
- A API valida sempre também; o frontend só esconde.

## Partilha de componentes entre telas
- Carteira e sinistros: um único componente de detalhe, usado no painel lateral da lista e na página `/[id]`.
- Operador reutiliza `features/claims` com `readOnly`.
- RN-54 (limite de carteira): modal a partir do alerta do G2. Não há tela nova.
