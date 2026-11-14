# QA e segurança: parte do cliente (Victor)

Revisão de 14/11/2026 no ramo `feat/victor`. Âmbito: cliente web (`src/app/(cliente)`, `src/features/cliente`), USSD (`src/app/ussd`, `src/features/ussd`), backend fictício do cliente (`src/mocks/cliente`, `src/mocks/handlers-cliente.ts`), hooks do cliente, sessão e middleware, e a app Expo (`mobile/`). As telas do Joisson só foram vistas para reportar.

## 1. Critérios que desclassificam (regulamento, `contexto.md`)

| Critério | Estado no cliente | Evidência |
|---|---|---|
| Protótipo só visual / sem ponta a ponta | ✅ Cumpre (com mocks) | `scripts/e2e-cliente.mjs`: 18/18 passos (registo → OTP → lavra → simulação → falha de pagamento → emissão → apólice → chuva → resultado → reclamação → sair). USSD E2E: tudo OK. App: `npm run smoke` "Tudo bem". O backend é fictício até a API do Paulo existir. |
| Fonte de dados externa e verificável | ⚠️ Parcial | O cliente mostra sempre a fonte (CHIRPS v3, confirmação ERA5-Land/INAMET) e a série é marcada ILUSTRATIVA (decisão 44). A ligação real às fontes é da API/dados (Paulo/Joisson). |
| Prémio ou indemnização sem cálculo explicável | ✅ Cumpre | Prémio = capital × 12,9 %, patrocinador 60 %, Kz inteiros (RN-57); tabela "Se chover → Recebe" de T e E; testes em `backend.test.ts` (12 900 / 7 740 / 5 160; 91 760 Kz com 195,3 mm). |
| Sem registos de auditoria | ⚠️ Depende da API | O cliente regista a aceitação (data, hora, versão das condições, RN-20) na apólice. A cadeia de auditoria (G8) é do portal; as acções do cliente têm de entrar nela na API real (ver §5). |
| Credenciais expostas | ✅ Cumpre | Nenhum segredo no repo nem no histórico (ver §3). Única "credencial" é a palavra-passe pública da demo (`demo`), documentada e só no mock. |
| Componentes sem licença clara | ✅ Cumpre, com uma decisão em aberto | `docs/licencas.md`: nada GPL/AGPL/Hippocratic no código entregue; sem `react-leaflet`. Em aberto: o nosso próprio código não declara licença (`UNLICENSED`). |

## 2. As 10 demonstrações (parte do cliente)

| # | Demonstração | Web | App | Notas |
|---|---|---|---|---|
| 1 | Registar cliente e localização (C1, C2) | ✅ E2E | ✅ smoke | Fora da região → RN-02; OTP errado → "Tem mais 2 tentativas". |
| 2 | Simular (C3) | ✅ E2E | ✅ smoke | Histórico 8 em 44 anos (backtest do G3). |
| 3 | Aceitar e pagar (C4) | ✅ E2E | ✅ smoke | Carteira `…000` falha (decisão 43), depois paga. |
| 4 | Emitir e consultar apólice (C5) | ✅ E2E | ✅ smoke | PDF: impressão do browser na web; `expo-print` na app (precisa de aparelho). |
| 8 | Pagar e notificar (C7, USSD) | ✅ E2E + USSD E2E | ✅ smoke | Fase Resultado: SN-2019-000123 APROVADO 91 760 Kz, SMS "Recebeu…". |
| 10 | Falha de dados ou duplicado (parte cliente) | ✅ | ✅ | APOLICE_DUPLICADA (RN-05), JANELA_FECHADA (RN-04), SIMULACAO_EXPIRADA (RN-13), testes no backend. |

## 3. Resultados da revisão

### Correcções feitas

| # | Severidade | Problema | Ficheiros | Estado |
|---|---|---|---|---|
| F1 | Média | `/ussd` importava `src/mocks/cliente/state` (seed com nomes e documentos) e `src/mocks/cliente/ussd`: o seed ia no bundle de produção dessa página (18,7 kB → 8,6 kB). | `src/lib/cliente-constants.ts` (novo), `src/features/ussd/ussd-screen.tsx`, `ussd-model.ts`, `src/mocks/cliente/state.ts`, `ussd.ts`; app: `mobile/src/lib/ussd.ts`, `app/demo.tsx`, `app/ussd.tsx`, `app/(entrada)/entrar.tsx` | Corrigido. Prova: depois do `npm run build`, `Shikongo`, `AG-000001`, `P-77812`, `CU000` e `cli_` só aparecem no chunk do `import()` dinâmico do MSW (`providers.tsx`), que nenhuma rota carrega à partida. Decisão 91. |
| F2 | Média | Relógios misturados: `expiresAt` do OTP calculado no relógio simulado (2018) e verificado no real. | `src/mocks/cliente/backend.ts:381` (+ cabeçalho "Relógios") | Corrigido. Segurança (OTP, sessão, USSD) no relógio real; negócio (subscrição, `validUntil`, fases) no relógio da demo. A web e a app não comparam o `expiresAt` do OTP com o relógio do aparelho. Testes em `security.test.ts`. Decisão 89. |
| F3 | Média | Open redirect em `next` do C1b: `"/\t/evil.com"` passava (o browser apaga o tab e fica `//evil.com`). | `src/features/cliente/entrada/safe-next.ts` + `safe-next.test.ts` | Corrigido: recusa `//`, `\`, espaços e controlo, e confirma a mesma origem com `new URL`. Testados `//evil.com`, `/\evil.com`, `https://evil.com`, `javascript:`, `data:`, `/\t/evil.com`. Também no browser: `next=/\evil.com` → `/cliente`. |
| F4 | Média | Middleware não usava `guardRoute` (aviso de lint) e um perfil desconhecido no cookie (`pr_role=X`) em `/gestor` ficava em ciclo de redirecções. | `src/lib/route-guard.ts`, `src/middleware.ts`, `src/lib/route-guard.test.ts` | Corrigido: uma só regra para G/O/C, perfil desconhecido = sem sessão. 9 testes (incluindo "o destino nunca volta a redireccionar"). Verificado com `curl` para os 5 cookies × 6 rotas. Decisão 92. |
| F5 | Baixa | Outro agricultor no mesmo browser podia ver por instantes dados em cache do anterior (o login só invalidava as queries). | `src/lib/api/hooks/cliente.ts:39` | Corrigido: `removeQueries` antes de gravar a sessão nova. |
| F6 | Baixa | Início do cliente destacava a linha da tabela mais próxima da chuva acumulada durante a época ("185 mm recebe tudo"), lido como promessa (skill §4). | `src/features/cliente/inicio/inicio-screen.tsx:130` | Corrigido: só destaca com `phase === "AVALIADA"`. A app não tem esta tabela no início. Decisão 90. Verificado no browser (Adesão e Época: 0 linhas; Resultado: 1). |
| F7 | Baixa | `toAscii` (USSD/SMS) usava `normalize("NFD")`, que depende do ICU (Hermes). | `src/mocks/cliente/util.ts:51` | Corrigido: mapa explícito U+00C0–U+024F gerado do NFD; teste compara com a versão NFD em todos os caracteres até U+024F e falha se `normalize` for chamado. |
| F8 | Baixa | `POST /demo/client-clock` aceitava mudanças com o modo demonstração desligado. | `src/mocks/handlers-cliente.ts:113` | Corrigido: 404 `DEMO_DESLIGADO` sem `NEXT_PUBLIC_DEMO_MODE`, como as rotas `/demo/*` do G9. |
| F9 | Baixa | Sem cabeçalhos de segurança. | `next.config.ts` | Corrigido: `nosniff`, `Referrer-Policy`, `X-Frame-Options: DENY` + `frame-ancestors 'none'`, `Permissions-Policy` (geolocalização só no site), sem `X-Powered-By`. Sem CSP estrita (MSW, mosaicos OSM). Verificado em `next dev` e `next start`; E2E e mapa sem erros. |
| F10 | Séria (axe) | Acessibilidade: ligação da marca com `aria-label="Início"` diferente do texto visível e 36 px de altura; grelha do histórico com `<li>` fora de lista; "250 mm" do C3 com contraste 4,2:1; régua do C3 com 28 px. | `client-header.tsx:19`, `history-grid.tsx:20`, `simular-screen.tsx:153` | Corrigido. axe (WCAG 2.1 A/AA) sem serious/critical em `/cliente/entrar`, `/cliente/codigo`, `/cliente`, `/simular`, `/apolices/[id]`, `/notificacoes`, `/ussd` a 390 px. |
| F11 | Docs | `mobile/DECISOES.md` (A-1…A-30) separado. | `docs/decisoes.md` (linhas 59–88), `mobile/DECISOES.md` (ponteiro), `mobile/README.md` | Corrigido. |

### Em aberto

| # | Severidade | Problema | Onde | Responsável |
|---|---|---|---|---|
| A1 | Média (decisão) | Os mocks (MSW) arrancam também em produção (decisão 39 do Joisson: `MOCKING_ENABLED` só depende de `NEXT_PUBLIC_API_MOCKING !== "disabled"`). Bom para a demo no Vercel; mas o deploy leva o backend fictício (com o utilizador `demo`) num chunk carregado em todas as páginas. Ao ligar a API real: `NEXT_PUBLIC_API_MOCKING=disabled` e `NEXT_PUBLIC_API_URL`. | `src/lib/api/config.ts:8` | Equipa / Joisson |
| A2 | Média | As rotas `/admin/*` e `/ops/*` do mock não validam o token (só o cookie `pr_role`, que o browser escreve, protege as telas). A API real tem de validar o perfil em cada rota. | `src/mocks/handlers.ts:60-205` | Joisson (mock) / Paulo (API) |
| A3 | Média | `npm audit --omit=dev` (web): 1 alta `postcss` dentro de `next` 15.5.29 e 1 moderada `next`; só há correcção no Next 16 (mudança grande, decisão 11). O `postcss` vulnerável corre no build com o nosso CSS, não com CSS de terceiros. App: 3 moderadas (`minimatch` em `@expo/fingerprint`, ferramenta de build); correcção só baixando o Expo. | `package.json`, `mobile/package.json` | Equipa |
| A4 | Baixa | ~~A app importava o backend fictício estaticamente: o bundle iOS levava o seed mesmo com `EXPO_PUBLIC_API_MOCKING=disabled`.~~ **Corrigido**: `require` condicional sobre `process.env.EXPO_PUBLIC_API_MOCKING`, que o Expo substitui no build. Prova (`expo export --platform ios --no-bytecode`): com `disabled`, 0 ocorrências de `Shikongo`, `AG-000001` e `P-77812`, e o bundle passa de 4 280 315 para 4 215 072 bytes; com os mocks ligados, o seed continua lá (demo intacta). `npm run smoke` OK. | `mobile/src/api/client.ts` | Victor ✅ |
| A5 | Baixa | Web: o token do agricultor fica em `sessionStorage` (lido por qualquer XSS). Não há XSS conhecido (sem `dangerouslySetInnerHTML`; SMS e avisos renderizados como texto). Com a API real: cookie `HttpOnly; Secure; SameSite=Lax`. | `src/stores/session.ts:62` | Paulo + Victor |
| A6 | Baixa | Sem `POST /auth/logout` no contrato: "Sair" apaga a sessão local (web e app, incluindo cópia offline e cache), mas o token continua válido no servidor até 30 min sem actividade. | `mobile/src/api/hooks.ts:74`, `src/features/cliente/shared/client-shell.tsx:43` | Paulo (rota) / Victor (chamar) |
| A7 | Baixa (só mock) | `GET /sms/inbox?phone=` é público e mostra o OTP de qualquer telefone: é a caixa SMS simulada da demo, corre no browser de cada visitante. Não pode existir na API real. | `src/mocks/handlers-cliente.ts:108` | Paulo (não implementar) |
| A8 | Baixa | Texto secundário abaixo de 16 px nas telas do cliente (rótulos 12–13 px, tabelas e legendas 14 px), tal como nas telas do design. O corpo principal tem 16 px. Alvos de toque: todos ≥ 48 px, excepto os rádios escondidos dentro dos cartões de capital (o cartão inteiro é o alvo) e a faixa SIMULADO (40 px, decisão 57). | telas do cliente | Victor + design (Carlos) |
| A9 | Decisão | O nosso código não declara licença (`UNLICENSED` em `web` e `protecao-rural-mobile`). | `package.json`, `mobile/package.json` | Equipa |
| A10 | Info | ~~O build avisava que o Next escolheu `/Users/vleonel/package-lock.json` como raiz.~~ **Corrigido**: `outputFileTracingRoot` fixo na pasta do projecto; `npm run build` sem o aviso. O ficheiro fora do repo não foi apagado. | `next.config.ts` | Victor ✅ |
| A11 | Info | `guardRoute` mudou: o perfil C em `/gestor`/`/operador` vai para `/cliente` (decisão 51) e um perfil desconhecido vai para `/entrar?next=…` em vez de `/entrar`. Duas linhas do teste do Joisson foram ajustadas. | `src/lib/route-guard.test.ts` | Joisson (confirmar) |

### Verificado sem problemas
- Rotas do agricultor exigem token válido (13 rotas: sem token, token inventado, token do Gestor `mock-u1` e token depois de sair → 401). Públicas: registo, OTP, regiões, produto, condições, USSD, SMS e relógio (`security.test.ts`).
- IDOR: outro agricultor recebe 404 em lavra, simulação, aceitação, apólice, chuva, sinistros, pagamento e reclamação; avisos isolados; marcar ids alheios como lidos não muda nada (`security.test.ts`).
- OTP: nunca na resposta (teste e browser), 6 algarismos com `crypto.getRandomValues`, 3 tentativas → bloqueio 15 min, reenvio após 60 s, expira em 5 min, código novo anula os anteriores. Sem `console.*` nas telas, hooks, mocks ou app (só nos scripts de teste).
- Documento sempre mascarado; o documento completo só fica no estado do backend.
- Segredos: `git grep` e `git log -p` (linhas acrescentadas) sem chaves, tokens, `-----BEGIN`, URLs com palavra-passe; nunca houve `.env`, `.pem`, `.key`, `.p12`, `.jks` ou `google-services` no histórico. `.env*` ignorado na raiz (excepto `.env.example`/`.env.development`, sem segredos) e em `mobile/`. `EXPO_PUBLIC_*` só tem URL e modo.
- App: token em `expo-secure-store` (memória na web), nunca em AsyncStorage; cópia offline (só apólices e avisos, por agricultor) apagada ao sair; permissões Android só `ACCESS_COARSE/FINE_LOCATION`, iOS "Usamos a sua localização só para marcar a lavra no mapa."; sem chave do Google Maps no repo.
- Perfis: G abre `/gestor` e `/operador`; G/O em rotas do cliente → a sua área; C em `/gestor` ou `/operador` → `/cliente`; `/ussd` público (curl e Playwright, login real da Marta).

## 4. O que precisa de aparelho real
- Expo Go / build: mapa nativo (`react-native-maps`), "Usar a minha localização" (permissão e texto em português), PDF com `expo-print` + `expo-sharing`, Keychain/Keystore (`expo-secure-store`), aviso offline com a rede desligada (NetInfo), teclado numérico e colar o OTP do SMS, tamanhos de letra do sistema aumentados, leitores de ecrã (VoiceOver/TalkBack).
- Android release: `react-native-maps` precisa de chave do Google Maps (guardar nos segredos do EAS, nunca no repo).
- USSD real: o simulador segue a convenção dos agregadores (`text` com `*`, CON/END, 160 caracteres, 180 s), mas o código `*123#` e o agregador são ilustrativos.

## 5. Recomendações para a API real (Paulo)
1. **OTP:** guardar só o hash (ex.: HMAC-SHA-256 com segredo do servidor), comparação em tempo constante, 5 min, 3 tentativas, bloqueio 15 min por telefone, reenvio ≥ 60 s; limites também por IP e por dispositivo; nunca devolver o código nem o registar em logs; enviar pelo agregador SMS.
2. **Limites no servidor:** `POST /auth/register`, `/auth/otp/request`, `/auth/otp/verify`, `/quotes`, `/complaints`, `/ussd/session` (por telefone e por IP). Respostas 429 com `retryInSec` (o cliente já trata).
3. **IDOR:** todas as rotas do agricultor filtram pelo `farmerId` do token; recurso alheio → 404 (decisão 49). Validar também o perfil em `/admin/*` e `/ops/*` (A2).
4. **Sessão:** token opaco aleatório (≥ 128 bits) guardado com hash, expira após 30 min sem actividade (deslizante), `POST /auth/logout` revoga; na web preferir cookie `HttpOnly; Secure; SameSite=Lax`.
5. **Relógio:** o servidor decide todas as expirações com a sua hora (o cliente não compara datas com o relógio do aparelho). As datas de negócio vêm do calendário do produto.
6. **Auditoria (cadeia do G8):** registar com quem, quando, IP/canal (web, app, USSD) e versão: registo do agricultor e pedido de OTP (sem o código), entrada, lavra criada (ponto e município calculado, RN-02), simulação (parâmetros e prémio, RN-10…13), **aceitação das condições com data/hora e versão (RN-20)**, pagamento do prémio (referência e resultado, RN-21), emissão (RN-22), reclamação (RN-84), avisos/SMS enviados e pedidos USSD que mudam estado (aderir/pagar).
7. **Dados pessoais:** documento cifrado em repouso e sempre mascarado nas respostas; telefone mostrado completo só ao próprio.
8. **Não implementar** as rotas só do mock: `GET /sms/inbox`, `/demo/client-clock` (ou só com `DEMO_MODE` e perfil G).
9. **Cabeçalhos e CORS:** CORS só para os domínios da web e da app; HTTPS obrigatório (a app em release recusa `http://`).

## 6. Como repetir
```bash
npm run typecheck && npm run lint && npm test && npm run build      # raiz
npm run dev & node scripts/e2e-cliente.mjs /tmp/capturas            # E2E do cliente (Playwright)
npx license-checker-rseidelsohn@4 --production --summary            # licenças (também em mobile/)
npm audit --omit=dev                                                # também em mobile/
cd mobile && npx tsc --noEmit && npx expo lint && npm run smoke && npx expo-doctor
```
Para o Chromium do Playwright: `PLAYWRIGHT_EXECUTABLE_PATH="$HOME/Library/Caches/ms-playwright/chromium-1248/chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing"`. O axe corre com o `axe-core` que já vem com o `eslint-config-next` (sem dependência nova).
