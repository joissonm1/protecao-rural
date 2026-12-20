# Licenças das dependências

Verificado a 14/11/2026 com `npx license-checker-rseidelsohn@4` (sem instalar nada global), na raiz (web) e em `mobile/`.
Regra do plano (docs/arquivo/victor/plano.md, regra 7): MIT, BSD, Apache-2.0 ou ISC no código que se entrega; também aceites 0BSD, CC0, OFL-1.1 (fontes) e MPL-2.0 só em ferramentas de build.
Repetir sempre que se acrescentar uma dependência: `npx license-checker-rseidelsohn@4 --production --summary`.

## Resultado

- **Nenhuma** dependência GPL, AGPL, Hippocratic ou sem licença no código que vai para o browser ou para a app. `react-leaflet` (Hippocratic) não está instalado (0 ocorrências nos `package-lock.json`).
- A assinalar (todas aceitáveis, explicadas em baixo): `@img/sharp-libvips-*` (LGPL-3.0, só servidor), `caniuse-lite` (CC-BY-4.0, dados de build), `lightningcss` (MPL-2.0, build), `axe-core` (MPL-2.0, só lint), `node-forge` (BSD-3-Clause **ou** GPL-2.0, build da app: escolhemos BSD-3-Clause), `argparse` (Python-2.0, build da app).
- **Em aberto (decisão da equipa):** o nosso próprio código não declara licença (`"private": true`, sem campo `license` nem ficheiro `LICENSE`; o verificador mostra `UNLICENSED` para `web` e `protecao-rural-mobile`). Para o critério "componentes sem licença clara", convém escolher uma (ex.: MIT, ou "todos os direitos reservados à equipa/NOSSA") e escrevê-la num `LICENSE` na raiz.

## Web (raiz)

Produção: 154 pacotes. MIT (114) · ISC (21) · Apache-2.0 (6) · BSD-3-Clause (4) · OFL-1.1 (2) · LGPL-3.0-or-later (1) · CC-BY-4.0 (1) · BSD-2-Clause (1) · 0BSD (1) · (MIT OR CC0-1.0) (1) · MIT AND ISC (1) · UNLICENSED (1).

### Dependências directas de produção

| Pacote | Versão | Licença | Para quê |
|---|---|---|---|
| @fontsource-variable/inter | 5.3.0 | OFL-1.1 | Fonte Inter (ficheiros OFL, embutidos no site) |
| @fontsource-variable/plus-jakarta-sans | 5.3.0 | OFL-1.1 | Fonte Plus Jakarta Sans (OFL) |
| @radix-ui/react-dialog | 1.3.1 | MIT | Diálogos acessíveis (shadcn/ui) |
| @radix-ui/react-slot | 1.5.0 | MIT | `asChild` dos botões |
| @tanstack/react-query | 5.107.1 | MIT | Pedidos e cache |
| class-variance-authority | 0.7.1 | Apache-2.0 | Variantes dos componentes |
| clsx | 2.1.1 | MIT | Classes condicionais |
| leaflet | 1.9.4 | BSD-2-Clause | Mapa da lavra (C2), sem react-leaflet |
| lucide-react | 1.72.0 | ISC | Ícones |
| msw | 2.15.0 | MIT | Mocks da API (Service Worker) |
| next | 15.5.29 | MIT | Framework |
| openapi-fetch | 0.17.0 | MIT | Cliente HTTP tipado |
| react | 19.1.0 | MIT | Base |
| react-dom | 19.1.0 | MIT | Base |
| recharts | 2.15.4 | MIT | Gráficos (G2, G7, C6) |
| echarts | 6.1.0 | Apache-2.0 | Gráficos do painel de precipitação do Gestor (PR #14) |
| echarts-for-react | 3.1.0 | MIT | Ligação do ECharts ao React (PR #14) |
| tailwind-merge | 3.7.0 | MIT | Junção de classes Tailwind |
| zustand | 5.1.0 | MIT | Sessão e relógio demo |

### Dependências directas de desenvolvimento (não entram no bundle)

| Pacote | Versão | Licença |
|---|---|---|
| @eslint/eslintrc | 3.3.7 | MIT |
| @tailwindcss/postcss | 4.3.5 | MIT |
| @tanstack/react-query-devtools | 5.107.1 | MIT |
| @testing-library/react | 16.3.3 | MIT |
| @types/leaflet | 1.9.22 | MIT |
| @types/node | 20.19.43 | MIT |
| @types/react | 19.3.0 | MIT |
| @types/react-dom | 19.3.0 | MIT |
| @vitejs/plugin-react | 4.7.0 | MIT |
| eslint | 9.39.5 | MIT |
| eslint-config-next | 15.5.29 | MIT |
| jsdom | 31.0.1 | MIT |
| openapi-typescript | 7.13.0 | MIT |
| playwright | 1.65.0 | Apache-2.0 |
| tailwindcss | 4.3.5 | MIT |
| typescript | 5.9.3 | Apache-2.0 |
| vitest | 3.2.7 | MIT |

Todas as dependências (produção + desenvolvimento): 618 pacotes. Fora das permissivas: `lightningcss` (MPL-2.0, motor CSS do Tailwind, só build), `axe-core` (MPL-2.0, regras de acessibilidade do `eslint-plugin-jsx-a11y`, só lint e testes), `@img/sharp-wasm32` (Apache-2.0 AND LGPL-3.0 AND MIT, alternativa opcional do sharp), `argparse` (Python-2.0) e `BlueOak-1.0.0` (permissiva).

### Notas
- **`@img/sharp-libvips-*` (LGPL-3.0-or-later):** dependência opcional do `next` (`sharp`, optimização de imagens no servidor). Biblioteca nativa carregada dinamicamente, não é modificada nem vai para o browser. A LGPL permite este uso; não usamos `next/image` com optimização no protótipo.
- **`caniuse-lite` (CC-BY-4.0):** base de dados de compatibilidade dos browsers usada na compilação (browserslist). Não é código; atribuição incluída no próprio pacote.
- **Fontes (OFL-1.1):** Inter e Plus Jakarta Sans via `@fontsource-variable`. Permite embutir no site; não permite vender a fonte sozinha.
- **Mapa:** `leaflet` (BSD-2-Clause). Os mosaicos são do OpenStreetMap (dados ODbL): a atribuição "© OpenStreetMap" fica visível no mapa da lavra.

### Lista completa de produção (web)

| Pacote | Versão | Licença |
|---|---|---|
| @babel/runtime | 7.29.14 | MIT |
| @fontsource-variable/inter | 5.3.0 | OFL-1.1 |
| @fontsource-variable/plus-jakarta-sans | 5.3.0 | OFL-1.1 |
| @img/colour | 1.1.0 | MIT |
| @img/sharp-darwin-x64 | 0.35.5 | Apache-2.0 |
| @img/sharp-libvips-darwin-x64 | 1.3.4 | LGPL-3.0-or-later |
| @inquirer/ansi | 2.1.0 | MIT |
| @inquirer/confirm | 6.4.0 | MIT |
| @inquirer/core | 12.1.0 | MIT |
| @inquirer/figures | 2.1.0 | MIT |
| @inquirer/type | 4.3.0 | MIT |
| @mswjs/interceptors | 0.41.9 | MIT |
| @next/env | 15.5.29 | MIT |
| @next/swc-darwin-x64 | 15.5.29 | MIT |
| @open-draft/deferred-promise | 2.2.0 | MIT |
| @open-draft/deferred-promise | 3.0.0 | MIT |
| @open-draft/logger | 0.3.0 | MIT |
| @open-draft/until | 2.1.0 | MIT |
| @radix-ui/primitive | 1.2.0 | MIT |
| @radix-ui/react-compose-refs | 1.1.5 | MIT |
| @radix-ui/react-context | 1.3.0 | MIT |
| @radix-ui/react-dialog | 1.3.1 | MIT |
| @radix-ui/react-dismissable-layer | 1.2.1 | MIT |
| @radix-ui/react-focus-guards | 1.2.0 | MIT |
| @radix-ui/react-focus-scope | 1.3.1 | MIT |
| @radix-ui/react-id | 1.1.4 | MIT |
| @radix-ui/react-portal | 1.2.0 | MIT |
| @radix-ui/react-presence | 1.1.11 | MIT |
| @radix-ui/react-primitive | 2.2.0 | MIT |
| @radix-ui/react-slot | 1.5.0 | MIT |
| @radix-ui/react-use-callback-ref | 1.1.5 | MIT |
| @radix-ui/react-use-controllable-state | 1.3.0 | MIT |
| @radix-ui/react-use-effect-event | 0.0.5 | MIT |
| @radix-ui/react-use-layout-effect | 1.1.4 | MIT |
| @swc/helpers | 0.5.15 | Apache-2.0 |
| @tanstack/query-core | 5.107.1 | MIT |
| @tanstack/react-query | 5.107.1 | MIT |
| @types/d3-array | 3.2.2 | MIT |
| @types/d3-color | 3.1.3 | MIT |
| @types/d3-ease | 3.0.2 | MIT |
| @types/d3-interpolate | 3.0.4 | MIT |
| @types/d3-path | 3.1.1 | MIT |
| @types/d3-scale | 4.0.9 | MIT |
| @types/d3-shape | 3.2.0 | MIT |
| @types/d3-time | 3.0.4 | MIT |
| @types/d3-timer | 3.0.2 | MIT |
| @types/node | 20.19.43 | MIT |
| @types/react-dom | 19.3.0 | MIT |
| @types/react | 19.3.0 | MIT |
| @types/set-cookie-parser | 2.4.10 | MIT |
| @types/statuses | 2.0.6 | MIT |
| ansi-regex | 5.0.1 | MIT |
| ansi-styles | 4.3.0 | MIT |
| aria-hidden | 1.2.6 | MIT |
| caniuse-lite | 1.0.30001826 | CC-BY-4.0 |
| class-variance-authority | 0.7.1 | Apache-2.0 |
| cli-width | 4.1.0 | ISC |
| client-only | 0.0.1 | MIT |
| cliui | 8.0.1 | ISC |
| clsx | 2.1.1 | MIT |
| color-convert | 2.0.1 | MIT |
| color-name | 1.1.4 | MIT |
| cookie | 1.1.1 | MIT |
| csstype | 3.2.3 | MIT |
| d3-array | 3.2.5 | ISC |
| d3-color | 3.1.1 | ISC |
| d3-ease | 3.0.2 | BSD-3-Clause |
| d3-format | 3.1.3 | ISC |
| d3-interpolate | 3.0.2 | ISC |
| d3-path | 3.1.1 | ISC |
| d3-scale | 4.0.3 | ISC |
| d3-shape | 3.2.1 | ISC |
| d3-time-format | 4.1.1 | ISC |
| d3-time | 3.1.1 | ISC |
| d3-timer | 3.0.2 | ISC |
| decimal.js-light | 2.5.1 | MIT |
| detect-libc | 2.1.2 | Apache-2.0 |
| detect-node-es | 1.1.0 | MIT |
| dom-helpers | 5.2.1 | MIT |
| emoji-regex | 8.0.0 | MIT |
| escalade | 3.2.0 | MIT |
| eventemitter3 | 4.0.7 | MIT |
| fast-equals | 5.4.5 | MIT |
| fast-string-truncated-width | 3.0.3 | MIT |
| fast-string-width | 3.0.2 | MIT |
| fast-wrap-ansi | 0.2.2 | MIT |
| get-caller-file | 2.0.5 | ISC |
| get-nonce | 1.0.1 | MIT |
| graphql | 16.15.0 | MIT |
| headers-polyfill | 5.0.1 | MIT |
| internmap | 2.0.3 | ISC |
| is-fullwidth-code-point | 3.0.0 | MIT |
| is-node-process | 1.2.0 | MIT |
| js-tokens | 4.0.0 | MIT |
| leaflet | 1.9.4 | BSD-2-Clause |
| lodash | 4.18.1 | MIT |
| loose-envify | 1.4.0 | MIT |
| lucide-react | 1.72.0 | ISC |
| msw | 2.15.0 | MIT |
| mute-stream | 4.0.0 | ISC |
| nanoid | 3.3.20 | MIT |
| next | 15.5.29 | MIT |
| object-assign | 4.1.1 | MIT |
| openapi-fetch | 0.17.0 | MIT |
| openapi-typescript-helpers | 0.1.0 | MIT |
| outvariant | 1.4.3 | MIT |
| path-to-regexp | 6.3.0 | MIT |
| picocolors | 1.1.1 | ISC |
| postcss | 8.4.31 | MIT |
| prop-types | 15.8.1 | MIT |
| react-dom | 19.1.0 | MIT |
| react-is | 16.13.1 | MIT |
| react-is | 18.3.1 | MIT |
| react-remove-scroll-bar | 2.3.8 | MIT |
| react-remove-scroll | 2.7.2 | MIT |
| react-smooth | 4.0.4 | MIT |
| react-style-singleton | 2.2.3 | MIT |
| react-transition-group | 4.4.5 | BSD-3-Clause |
| react | 19.1.0 | MIT |
| recharts-scale | 0.4.5 | MIT |
| recharts | 2.15.4 | MIT |
| require-directory | 2.1.1 | MIT |
| rettime | 0.11.12 | MIT |
| scheduler | 0.26.0 | MIT |
| semver | 7.8.6 | ISC |
| set-cookie-parser | 3.2.2 | MIT |
| sharp | 0.35.5 | Apache-2.0 |
| signal-exit | 4.1.0 | ISC |
| source-map-js | 1.2.2 | BSD-3-Clause |
| statuses | 2.0.2 | MIT |
| strict-event-emitter | 0.5.1 | MIT |
| string-width | 4.2.3 | MIT |
| strip-ansi | 6.0.1 | MIT |
| styled-jsx | 5.1.6 | MIT |
| tagged-tag | 1.0.0 | MIT |
| tailwind-merge | 3.7.0 | MIT |
| tiny-invariant | 1.3.3 | MIT |
| tldts-core | 7.5.2 | MIT |
| tldts | 7.5.2 | MIT |
| tough-cookie | 6.1.0 | BSD-3-Clause |
| tslib | 2.9.1 | 0BSD |
| type-fest | 5.10.0 | (MIT OR CC0-1.0) |
| typescript | 5.9.3 | Apache-2.0 |
| undici-types | 6.21.0 | MIT |
| until-async | 3.0.2 | MIT |
| use-callback-ref | 1.3.3 | MIT |
| use-sidecar | 1.1.3 | MIT |
| victory-vendor | 36.9.2 | MIT AND ISC |
| wrap-ansi | 7.0.0 | MIT |
| y18n | 5.0.8 | ISC |
| yargs-parser | 21.1.1 | ISC |
| yargs | 17.7.3 | MIT |
| zustand | 5.1.0 | MIT |

## App Expo (mobile/)

Detalhe por dependência directa em `mobile/LICENCAS.md` (confirmado a 14/11/2026: as versões e licenças dessa tabela batem com o verificador).
Produção: 531 pacotes. MIT (466) · ISC (24) · BSD-2-Clause (10) · BSD-3-Clause (7) · Apache-2.0 (6) · BlueOak-1.0.0 (3) · MIT AND OFL-1.1 (2, fontes) · Unlicense (2) · (MIT OR CC0-1.0) (2) · MPL-2.0 (2, lightningcss) · CC0-1.0 · 0BSD · (MIT OR Apache-2.0) · CC-BY-4.0 (caniuse-lite) · Python-2.0 (argparse) · (BSD-3-Clause OR GPL-2.0) (node-forge) · UNLICENSED (a própria app).
Os pacotes fora das permissivas são ferramentas do Expo CLI/Metro que não entram no bundle da app (ver as notas de `mobile/LICENCAS.md`).
