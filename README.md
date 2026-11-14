# Protecção Rural · Portal web (Gestor e Operador)

Protótipo do Hackathon NOSSA Seguros · ITEL 2026: seguro paramétrico de seca para o massango do Cunene.
Este projecto é o `web/` do repositório `protecao-rural`. Cobre as telas do Gestor (G1–G9) e do Operador (O1–O2).

**Dados fictícios de demonstração.** A época simulada é 2018/19.

## Stack
Next.js 15 (App Router) · TypeScript · Tailwind v4 · componentes estilo shadcn/ui (Radix + cva) · TanStack Query + openapi-fetch · MSW (mocks, ligados por defeito) · Zustand (sessão e relógio demo) · Recharts · lucide-react.

## Comandos
```
npm run dev         # http://localhost:3000, MSW ligado por .env.development
npm run typecheck   # tsc --noEmit
npm run lint
npm test            # vitest
npm run build
npm run shoot       # capturas a 1440 px; PLAYWRIGHT_EXECUTABLE_PATH opcional
npm run api:types   # gera src/lib/api/schema.d.ts a partir de $OPENAPI_URL
```

## Logins de demonstração
Palavra-passe `demo`:
- Gestor: `marta.ngola@nossa.demo`
- Operador: `paulo.kiala@nossa.demo`

## Estrutura
```
src/app/            rotas: (auth)/entrar, gestor/(portal)/*, operador/(portal)/*
src/components/     ui (primitivos), shared (2+ telas), domain (gráficos, curva, evidência)
src/features/       componentes de uma única tela
src/lib/api/        cliente, query keys e hooks
src/mocks/          MSW: constants, data, handlers
src/types/          tipos do contrato
design/             telas de referência (.dc.html) e capturas
docs/               documentação
```
`src/app/(cliente)/` e `src/app/ussd/` estão reservados para o Victor.

## Documentação
- `CLAUDE.md`: regras e estado do projecto.
- `docs/architecture.md` · `docs/design-system.md` · `docs/conventions.md` · `docs/data-layer.md` · `docs/decisoes.md`.

## Deploy de demonstração (Vercel)
Não há API real ainda: os mocks (MSW) estão ligados por defeito, também em produção. Basta fazer deploy, sem variáveis de ambiente. Os dados vivem no browser e voltam ao seed ao recarregar. Com a API real: `NEXT_PUBLIC_API_MOCKING=disabled` e `NEXT_PUBLIC_API_URL`.
