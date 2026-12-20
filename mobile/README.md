# Protecção Rural · App do agricultor (Expo)

App móvel do cliente (agricultor) do protótipo NOSSA Seguros · Hackathon ITEL 2026: seguro paramétrico de seca para o massango do Cunene.
Ecrãs C1–C8 (ver `../design/screens/C*.dc.html`) e simulador USSD no menu de demonstração. Plano: `../docs/arquivo/victor/plano.md`.

- Expo SDK 58 · React Native 0.88 · Expo Router · TypeScript.
- Dados: TanStack Query sobre `src/api/client.ts` (único ponto com `fetch`).
- Sessão: token em `expo-secure-store`, termina após 30 min sem actividade.

## Como correr com o Expo Go

1. Instalar o **Expo Go** no telemóvel (App Store / Play Store), versão para o SDK 58.
2. No computador:
   ```bash
   cd mobile
   npm install
   cp .env.example .env      # opcional: os valores por defeito já servem para a demo
   npx expo start
   ```
3. Ler o código QR com a câmara (iPhone) ou com a app Expo Go (Android). O telemóvel e o computador têm de estar na mesma rede Wi‑Fi (ou usar `npx expo start --tunnel`).

Outros comandos:
```bash
npm run android     # abre no emulador Android
npm run ios         # abre no simulador iOS (macOS)
npm run web         # versão web (só para desenvolvimento; mapa Leaflet + OpenStreetMap)
npm run typecheck   # tsc --noEmit
npm run lint        # expo lint
npm run doctor      # expo-doctor
npm run smoke       # percorre o mock de ponta a ponta (registo → OTP → lavra → simulação → adesão → pagamento → resultado → reclamação → USSD)
```

## Gerar o APK (Android)

```bash
npm run apk
# → android/app/build/outputs/apk/release/app-release.apk
```

- Precisa do Android SDK (`ANDROID_HOME`) e de um JDK 17 ou 21. A pasta `android/` é gerada pelo `expo prebuild` e não vai para o git.
- As definições do build vivem no plugin `plugins/with-android-release.js` (decisão 120): **sem minificação R8** (com ela a app fechava ao abrir: `Failed to create an instance of class androidx.work.impl.WorkDatabase`) e código nativo para **armeabi-v7a** (telemóveis de 32 bits), **arm64-v8a** e **x86_64** (emulador).
- O script passa `-PreactNativeArchitectures=...` porque um `~/.gradle/gradle.properties` global pode forçar só `arm64-v8a`, e esse APK não abre nos telemóveis de 32 bits.
- Se o NDK por defeito estiver incompleto na máquina, defina `ANDROID_NDK_VERSION` (ex.: `28.2.13676358`) antes do `npm run apk`.
- O APK vai assinado com a chave de debug: serve para instalar e testar, não para a Play Store.
- As ligações legais do Perfil abrem `EXPO_PUBLIC_SITE_URL`; defina-a para o endereço do site publicado antes de gerar.

## Variáveis de ambiente

Ficam em `mobile/.env` (não versionado; modelo em `.env.example`). São públicas: vão dentro da app, por isso **nunca** levam segredos.

| Variável | Por defeito | Para quê |
|---|---|---|
| `EXPO_PUBLIC_API_URL` | `http://localhost:3000/api/v1` | Base da API REST v1. No telemóvel, usar o IP do computador (ex.: `http://192.168.1.20:3000/api/v1`), não `localhost`. |
| `EXPO_PUBLIC_API_MOCKING` | `enabled` | `enabled`: backend fictício dentro da app. Outro valor: API real. |

Depois de mudar o `.env`, reiniciar com `npx expo start -c`.

## Mock ou API real

- **Mock (`EXPO_PUBLIC_API_MOCKING=enabled`)**: `src/api/client.ts` entrega cada pedido a `src/api/mock-transport.ts`, que o encaminha para o backend fictício partilhado com a web (`../src/mocks/cliente`, TS puro). As regras, o relógio da demo, o motor USSD e a caixa de SMS são os mesmos da web. A faixa listrada **SIMULADO** aparece no topo; tocar nela abre o menu de demonstração (fase do relógio e simulador USSD).
- **API real (`EXPO_PUBLIC_API_MOCKING=disabled`)**: pedidos HTTP para `EXPO_PUBLIC_API_URL` com `Authorization: Bearer <token>`. Erros chegam como `{ code, message, rule }` e viram `ApiClientError`; um 401 limpa a sessão.
- Os ecrãs nunca chamam `fetch`: usam os hooks de `@/api`. Trocar de modo é só mudar a variável.
- O código OTP **nunca** vem da API: na demo aparece na caixa de SMS simulada.

- O estado do mock vive só em memória: recarregar a app repõe a demonstração (a sessão guardada deixa de valer e a app volta a "Entrar").

### Percurso de demonstração
0. **Primeira vez**: abertura animada e introdução em 3 passos ("Saltar" ou "Começar"). Para a ver outra vez: Início → avatar → Perfil → "Ver a introdução outra vez".
1. **Entrar** → "Já tenho conta — entrar" → `923 456 123` (Dona Ndapandula, já tem a apólice `NS-PAR-2018-000123`), ou registar um número novo para fazer tudo do zero.
2. **Código**: "Abrir a caixa de SMS (simulada)" mostra o código de 6 números.
3. Número novo: **Lavra** (mapa ou coordenadas; fora de Ombadja/Cuanhama dá "Região ainda não coberta") → **Simular** → **Condições** → pagar. Carteira a terminar em `000` simula falta de saldo.
4. Faixa **SIMULADO** → **Demonstração**: mudar a fase (Adesão → Época → Resultado) muda a chuva, os avisos, o sinistro e os SMS. Também abre o **simulador USSD** e a **caixa de SMS**.

## Monorepo: código partilhado com a web

A app lê código TS puro do projecto web (`../src`) pelo alias `@shared/*`:

| Import na app | Ficheiro |
|---|---|
| `@shared/types` | `../src/types` (contrato: `cliente.ts`, `api.ts`) |
| `@shared/mocks/cliente` | `../src/mocks/cliente` (backend fictício) |
| `@shared/lib/tokens` | `../src/lib/tokens.ts` (cores do `@theme`) |
| `@shared/components/domain/payout` | cálculo da indemnização |
| `@shared/lib/format` · `@shared/mocks/constants` | formatação e constantes da época |

Como funciona:
- `tsconfig.json`: `paths` `@shared/*` → `../src/*`, `@/*` → `./src/*`, e `@/types` → `../src/types` (os ficheiros partilhados fazem `import type … from "@/types"`).
- `metro.config.js`: `watchFolders` inclui `../src`; `resolveRequest` trata `@shared/*` e `@/types`; os pacotes resolvem-se só a partir de `mobile/node_modules` (o `node_modules` da raiz está bloqueado para não haver duas cópias de `react`).
- **Regra:** os ficheiros partilhados não podem importar pacotes (React, Next, MSW, DOM) nem fazer imports de runtime com `@/…` (o `@/` da app aponta para `mobile/src`). Só `import type` de `@/types` ou caminhos relativos.
- A web exclui `mobile/` do seu `tsconfig` e `eslint`.

### Formatação
Os valores em Kz usam o `formatKz` partilhado (`src/lib/format.ts`, milhares agrupados à mão, sem depender do `Intl` do Hermes). As datas usam `src/lib/dates.ts` (hora de Angola, UTC+1 fixo, sem `Intl`).

### Decisões
Ambiguidades das telas resolvidas na app: `../docs/decisoes.md`, linhas 59–88 "(Victor, app)" (eram A-1…A-30 em `DECISOES.md`).

## Estrutura

```
mobile/
├── app.json · metro.config.js · tsconfig.json · eslint.config.js · .env.example
├── LICENCAS.md                 dependências e licenças
└── src/
    ├── app/                    rotas (Expo Router)
    │   ├── _layout.tsx         fontes, React Query, faixa SIMULADO, aviso offline
    │   ├── index.tsx           com sessão → Início; sem sessão → Entrar
    │   ├── (entrada)/          entrar (C1) → codigo (C1b) → lavra (C2)
    │   ├── (tabs)/
    │   │   ├── inicio/         index (resumo) · simular (C3) → adesao/[quoteId] (C4) → emitida (C4b)
    │   │   ├── apolice/        index (C5 + PDF) · chuva (C6)
    │   │   └── avisos/         index (C7) · pagamentos · reclamacao (C8)
    │   ├── demo.tsx            menu de demonstração (escondido; abre pela faixa SIMULADO)
    │   └── ussd.tsx            simulador USSD + SMS
    ├── api/                    config, client (fetch + token + erros), session (secure store, 30 min),
    │                           offline (AsyncStorage), mock-transport, hooks (React Query)
    ├── components/
    │   ├── ui/                 Button, TextField, Card, Badge/StatusBadge, Alert, ApiErrorAlert, ScreenHeader,
    │   │                       DemoBand, StateView, OfflineBanner, CapitalSelector, RadioCard/Checkbox, Sheet, Skeleton
    │   ├── domain/             RainChart, RainGauge, Timeline, SmsInbox, PolicyPdfButton, PendingPremiumCard
    │   ├── farm/               FarmMap (nativo: react-native-maps) e FarmMap.web (só coordenadas)
    │   ├── quote/              PayoutSimulator, HistoryGrid
    │   ├── states/             estados de C-Estados (janela fechada, apólice duplicada, simulação expirada)
    │   └── shell/              TabBar, AppChrome, SessionGate
    ├── hooks/                  useOnline (NetInfo)
    ├── lib/                    money, dates, phone, geo, ussd, policy-pdf, navigation, crypto
    └── theme/                  cores (de @shared/lib/tokens), fontes, escala tipográfica, espaços
```

## Regras de UI (resumo da skill)
- Textos copiados das telas `.dc.html`, com a grafia da equipa ("activa", "protecção").
- Corpo ≥ 16 px; valores em Kz 28–36 px com números tabulares; toque ≥ 48 px.
- Estados com ícone + palavra (`StatusBadge`). Cores só do tema, nunca hex nos ecrãs.
- Durante a época nunca dizer "vai receber"; só depois da avaliação.
- O agricultor vê a mensagem humana do erro; o código `RN-xx` só em "detalhes".

## Instalar no iPhone (iOS)

Precisa do **Xcode 26** (Swift 6.2) com a plataforma iOS descarregada (Xcode → Settings → Components) e de uma Apple ID no Xcode. Num Mac que fica no macOS 15, use o Xcode 26.1.1: as versões seguintes pedem o macOS 26.

```bash
npx expo prebuild -p ios --no-install && (cd ios && pod install)
git apply patches/*.patch   # correcções do Expo SDK 58 para o Xcode 26.1 (ver abaixo)
cd ios && xcodebuild -workspace ProteccaoRural.xcworkspace -scheme ProteccaoRural -configuration Release \
  -destination "generic/platform=iOS" -derivedDataPath DerivedData DEVELOPMENT_TEAM=<a sua equipa> \
  CODE_SIGN_STYLE=Automatic -allowProvisioningUpdates build
xcrun devicectl device install app --device <id do iPhone> DerivedData/Build/Products/Release-iphoneos/ProteccaoRural.app
```

- `patches/expo-modules-jsi-xcode26.patch`: o Expo SDK 58 foi feito para o Xcode 27 e uma linha não compila com o Swift 6.2.1. `patches/expo-autolinking-scan-timeout.patch`: o scan dos módulos tem 5 s, pouco para um Mac Intel. Voltar a aplicar depois de cada `npm install`.
- Não apague `ios/build`: o `pod install` gera lá ficheiros de que o build precisa (por isso o build usa `DerivedData`).
- Com uma Apple ID gratuita a app deixa de abrir ao fim de 7 dias. No iPhone, a primeira vez: Definições → Geral → VPN e gestão de dispositivos → Confiar.
