# Protecção Rural · Portal web (Gestor e Operador)

Protótipo do Hackathon NOSSA Seguros · ITEL 2026: seguro paramétrico de seca para o massango do Cunene.
Este projecto é o `web/` do repositório `protecao-rural` (doc 10). Âmbito actual: telas G1–G9 e O1–O2.

## Stack
- Next.js 15 (App Router) + TypeScript + Tailwind v4 (tokens em `src/app/globals.css`).
- Componentes estilo shadcn/ui (Radix + cva) em `src/components/ui`.
- Dados: TanStack Query + openapi-fetch. Tipos manuais até ao OpenAPI v0.1 (16/11).
- Mocks: MSW, ligados por defeito (também no deploy) até haver API real; `NEXT_PUBLIC_API_MOCKING=disabled` desliga.
- Estado de UI: search params para filtros; Zustand só para sessão e relógio demo.
- Ícones: lucide-react. Fontes locais: `@fontsource-variable` (Inter, Plus Jakarta Sans).

## Comandos
```
npm run dev         # http://localhost:3000, MSW ligado por .env.development
npm run typecheck   # tsc --noEmit
npm run lint
npm test            # vitest: cálculo da PayoutCurve
npm run build
npm run shoot       # capturas a 1440 px; PLAYWRIGHT_EXECUTABLE_PATH opcional
npm run api:types   # gera src/lib/api/schema.d.ts a partir de $OPENAPI_URL
```
Login de demonstração (palavra-passe `demo`): `marta.ngola@nossa.demo` (Gestor), `paulo.kiala@nossa.demo` (Operador).

## Onde está cada coisa
- `src/app/(auth)/entrar` · `src/app/gestor/(portal)/*` · `src/app/operador/(portal)/*`: rotas.
- `src/components/ui`: primitivos. `src/components/shared`: AppShell e peças usadas em 2 ou mais telas.
- `src/features/<módulo>/`: componentes de uma única tela (criar ao implementar a tela).
- `src/lib/api`: cliente, query keys, hooks. `src/lib/format.ts`: Kz, mm, datas.
- `src/types`: contrato. `src/mocks`: constants, data, handlers.
- `design/screens/*.dc.html` + `design/screenshots/*.png`: referência visual de cada tela.
- `src/app/(cliente)/` e `src/app/ussd/`: reservados para o Victor. Não mexer.

## Regras
- Implementar cada tela a partir de `design/screens/<código>*.dc.html`. Copiar os textos tal como estão.
- Usar só tokens do `@theme`. Nunca hex soltos nas telas.
- Importar tipos de `@/types` e hooks de `@/lib/api`. Nunca `fetch` nas telas.
- Tirar época, datas, prefixos e limiares de `src/mocks/constants.ts` (época 2018/19).
- Tratar dinheiro em Kz inteiros (RN-57). Mostrar o código `RN-xx` junto de decisões e estados.
- Mostrar estados com `StatusBadge` (ícone + palavra).
- Escrever com a ortografia das telas ("activa", "excepções", "Protecção").
- Antes de dar uma tela por feita: correr `npm run typecheck && npm run lint` e comparar com a captura a 1440 px.
- Registar em `docs/decisoes.md` qualquer decisão sobre ambiguidades das telas.

## Estado
- Victor (`feat/victor`): feito o cliente web C1–C8 (+ estados e início desktop), o simulador USSD (`/ussd`) e o backend fictício do cliente. App Expo (`mobile/`) feita: C1–C8, demo e USSD com o mesmo backend fictício. QA e segurança: `docs/victor/qa-seguranca.md`.
- v0.3 (19/11, ramo `feat/FE-G-v03-workshop`): segunda opinião (O1, O2, G5), quatro quadrantes e frase simples (G5, G2), hierarquia de fontes (G7), perfil do campo e área agrícola GGPEN (G4, O2), carteira em stress (G10, `/gestor/carteira/stress`) e produto A/B no G9. Decisões 100–108. O estúdio de produto (G3 novo) é do Victor (FE-C-13).
- As rotas ainda sem tela mostram `PendingScreen` (temporário).
- Feito: scaffold, tokens, AppShell, componentes base, tipos, mocks, camada de API, G1–G9 (G2 com modal RN-54 e RainChart; G4 e G5 com lista, painel e página) e O1, O2 (mais `/operador/sinistros` em leitura).
- Por fazer: ligar ao OpenAPI real (v0.1, 16/11) e desligar o MSW; confirmar cores com o manual da NOSSA; confirmar a curva "Escalões" (hoje "Ilustrativa"); pedir à API as rotas só do mock (`/admin/sources/comparison`, `/demo/product`, PDF da apólice, exportação completa) e as novas da v0.3 (`/admin/second-opinion/flags`, `/admin/indicators`, `/admin/quadrants`, `/admin/portfolio/stress`, `/admin/sources/hierarchy`, `/admin/land-use`, `/admin/farm-profile`, `/catalog/products`).

## Parte do Victor (ramo `feat/victor`)
- Cliente web C1–C8 em `src/app/(cliente)` (entrada em `/cliente/entrar`, decisão 36), simulador USSD em `/ussd`, app Expo em `mobile/`.
- Plano e regras: `docs/victor/plano.md`. Contexto da conversa de design: `docs/victor/contexto.md`. Skill do design: `docs/skills/protecao-rural-design.md`.
- Backend fictício único (TS puro) em `src/mocks/cliente/`: MSW na web, transporte de mock na app.
- `mobile/` está fora do tsconfig/eslint/vitest da web; comandos próprios em `mobile/README.md`.

## Grafo do projecto (graphify)
- Antes de ler muitos ficheiros, perguntar ao grafo: `graphify query "<pergunta>"` (ou `graphify explain "<nó>"`). Relatório: `graphify-out/GRAPH_REPORT.md`.
- Depois de mudanças grandes: `/graphify . --update`. `graphify-out/` não vai para o git.

## Docs
- `docs/architecture.md`: ler antes de criar uma rota, um layout ou uma pasta nova.
- `docs/design-system.md`: ler antes de estilizar uma tela ou criar um componente.
- `docs/conventions.md`: ler antes de escrever código, texto ou abrir um pull request.
- `docs/data-layer.md`: ler antes de ligar uma tela a dados, criar um mock ou trocar para o OpenAPI real.
- `docs/decisoes.md`: ler quando uma tela parecer contradizer outra ou o doc 10.
