# Licenças das dependências da app (mobile/)

Regra do plano (docs/arquivo/victor/plano.md, regra 7): só MIT, BSD, Apache ou ISC. **Sem `react-leaflet`** (licença Hippocratic): o mapa da lavra usa `react-native-maps` (MIT).
Verificado a 13/11/2026 e de novo a 14/11/2026 (revisão de QA, ver `../docs/licencas.md`) com `npx license-checker-rseidelsohn --production --summary`. Repetir sempre que se acrescentar uma dependência.

## Dependências directas

| Pacote | Versão | Licença | Para quê |
|---|---|---|---|
| expo | 58.0.25 | MIT | SDK Expo 58 |
| expo-router | 58.0.31 | MIT | Navegação por ficheiros (pilha de entrada + separadores) |
| expo-constants · expo-linking | 58.x | MIT | Exigidos pelo expo-router |
| expo-status-bar · expo-splash-screen | 58.x | MIT | Barra de estado e ecrã de arranque (esperar pelas fontes) |
| expo-font | 58.0.12 | MIT | Carregar fontes |
| @expo-google-fonts/inter | 0.4.2 | MIT (código) · OFL-1.1 (ficheiros da fonte) | Inter: corpo, tabelas, números |
| @expo-google-fonts/plus-jakarta-sans | 0.4.2 | MIT (código) · OFL-1.1 (ficheiros da fonte) | Plus Jakarta Sans: títulos |
| expo-secure-store | 58.0.3 | MIT | Token da sessão no Keychain/Keystore |
| @react-native-async-storage/async-storage | 2.2.0 | MIT | Cópia offline da apólice e dos avisos (sem dados sensíveis) |
| @tanstack/react-query | 5.107.1 | MIT | Pedidos, cache, estados de carregamento |
| react-native-svg | 15.16.0 | MIT | Ícones, faixa SIMULADO, gráficos da chuva |
| lucide-react-native | 1.72.0 | ISC | Ícones (o mesmo conjunto da web) |
| leaflet | 1.9.4 | BSD-2-Clause | Mapa da lavra só na versão web da app (decisão 110); nativo usa react-native-maps |
| expo-print | 58.0.9 | MIT | PDF da apólice (C5) |
| expo-sharing | 58.0.23 | MIT | Partilhar/guardar o PDF |
| expo-location | 58.0.22 | MIT | "Usar a minha localização" (C2) |
| react-native-maps | 1.29.11 | MIT | Mapa da lavra (C2), compatível com Expo Go. No Android, mosaicos do OpenStreetMap (dados ODbL, atribuição "© OpenStreetMap" visível no mapa; sem chave Google, decisão 96). |
| @react-native-community/netinfo | 12.0.1 | MIT | Estado offline ("Sem ligação…") |
| expo-crypto | 58.x | MIT | `crypto.getRandomValues` para o OTP e os tokens do backend fictício |
| react · react-native | 19.3.0 · 0.88.1 | MIT | Base |
| react-native-safe-area-context · react-native-screens | 5.11.1 · 4.30.1 | MIT | Exigidos pelo expo-router |
| react-dom · react-native-web · @expo/metro-runtime | 19.3.0 · 0.21.4 · 58.0.17 | MIT | `npm run web` (só desenvolvimento) |

### Dependências de desenvolvimento
| Pacote | Licença |
|---|---|
| typescript 6.0.3 | Apache-2.0 |
| eslint 9.39.5 · eslint-config-expo 58.0.4 · @types/react 19.3.0 | MIT |
| tsx 4.x (`npm run smoke`) | MIT |

## Notas
- **Fontes (OFL-1.1):** a SIL Open Font License é a licença padrão das fontes livres (a web usa as mesmas fontes via `@fontsource-variable`, também OFL). Permite embutir na app; não permite vender a fonte sozinha. O código dos pacotes é MIT.
- **Dependências transitivas** (ferramentas de build do Expo CLI/Metro, não entram no bundle da app): `lightningcss` (MPL-2.0), `node-forge` (BSD-3-Clause **ou** GPL-2.0: escolhemos BSD-3-Clause), `argparse` (Python-2.0), `graceful-fs`/`minimatch`/`sax` (BlueOak-1.0.0, permissiva), `caniuse-lite` (CC-BY-4.0, dados). Todas são licenças permissivas ou de ficheiro, sem obrigações para o código da app.
- O resto das 520+ dependências transitivas é MIT, ISC, BSD-2/3, Apache-2.0, 0BSD, CC0 ou Unlicense.
