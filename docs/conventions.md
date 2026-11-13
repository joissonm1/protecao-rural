# Convenções

Fontes: doc 10 §1 (convenções do repositório) e decisões em `docs/decisoes.md`.

## Dados e valores
- Tratar dinheiro sempre em Kz inteiros (RN-57). Mostrar com `formatKz` ou `formatKzMillions`.
- Mostrar chuva com 1 casa decimal: `formatMm`.
- Receber datas em UTC e mostrá-las em hora de Angola: `formatDate`, `formatDateTime`.
- Usar só dados fictícios. Assinalar "Dados fictícios de demonstração" quando a tela o mostra.

## Época da demonstração
- Usar 2018/19 em todas as telas. Data, prefixos (`NS-PAR-2018-`, `SN-2019-`, `PG-2019-`) e limiares vêm só de `src/mocks/constants.ts`.
- Não escrever datas nem números de apólice à mão nas telas.

## Regras de negócio
- Mostrar o código da regra (`RuleTag`) junto de cada decisão, estado ou evento, como nas telas.
- Ler os erros da API no formato `{ code, message, rule }` (`ApiRequestError.body`).
- Calcular a curva de indemnização a partir de T e E do produto. Não fixar 310 e 125 no código.
- O ramo que paga é chuva **< T** (310 mm). O doc Fluxos diz "≥ 310" por erro.

## Texto e ortografia
- Escrever em português de Angola, com a ortografia das telas: "activa", "excepções", "Protecção", "actualização".
- Copiar os textos das telas. Não reescrever.

## Código
- Importar tipos só de `@/types` e hooks só de `@/lib/api`.
- Nunca chamar `fetch` nas telas.
- Guardar filtros e página nos search params. Guardar no Zustand só a sessão e o relógio demo.
- Colocar componentes de uma única tela em `src/features/<módulo>/`. Em `components/shared` só os que se repetem em 2 ou mais telas.
- Usar `cn()` para juntar classes. Usar tokens do `@theme`, nunca hex soltos nas telas.

## Git
- Criar ramos `feat/<código-da-tarefa>` (ex.: `feat/FE-G-03`).
- Fazer pull requests pequenos, revistos por outra pessoa. Manter `main` sempre a funcionar.
- Nunca pôr credenciais reais no repositório. `.env.example` e `.env.development` não têm segredos.
