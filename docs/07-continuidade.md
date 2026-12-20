# 07 · Continuidade e operação do front

Como se publica, como se volta atrás e o que fazer quando algo falha. A continuidade dos dados de chuva (atrasos, falhas e conflito de fontes) e da API está no doc 05 do backend.

## 1. Onde corre

| Parte | Onde | Como se publica |
|---|---|---|
| Web | Vercel, https://protecao-rural-lilac.vercel.app | `npx vercel --prod --yes` a partir da raiz (o projecto não está ligado ao Git) |
| App iOS | Instalada à mão em aparelhos da equipa (conta Apple gratuita) | Build Release no Xcode e `xcrun devicectl device install app` (ver `mobile/README.md`) |
| API | VPS Contabo com Coolify, https://api.13.140.175.150.sslip.io | Deploy automático a cada push no `master` do backend |

Variáveis no Vercel: `BACKEND_URL` (API) e `NEXT_PUBLIC_API_MOCKING=disabled`. Na app: `EXPO_PUBLIC_API_URL` em `mobile/.env`.

## 2. Publicar com segurança

1. Verificações da secção 5 de [05 · Testes](05-testes.md).
2. Commit no `main` com a decisão em `docs/decisoes.md`.
3. `npx vercel --prod --yes`.
4. Confirmar no site: `/`, `/cliente/entrar`, `/entrar`, `/verificar`, `/ussd` respondem 200 e o catálogo carrega.

## 3. Voltar atrás

| Problema | Acção |
|---|---|
| Publicação da web com erro | No painel do Vercel, «Promote» da publicação anterior; ou `npx vercel rollback` |
| Commit com erro | `git revert <commit>` e publicar de novo |
| App com erro | Reinstalar o build anterior (guardar o `.app` de cada versão de demonstração) |

## 4. Falhas e o que o utilizador vê

| Falha | Efeito | Resposta |
|---|---|---|
| API em baixo | Os ecrãs mostram a mensagem de erro; nada é inventado | Reiniciar no Coolify; a web continua a servir a landing e as páginas legais |
| Rota nova ainda não publicada no backend | Bloco «A API ainda não devolve…» (ex.: estações no G2) | Publicar o ramo do backend |
| Vercel em baixo | Web indisponível | Correr localmente: `BACKEND_URL=<api> npm run build && npm start` |
| Certificado da app expira (7 dias, conta gratuita) | A app deixa de abrir | Voltar a compilar e instalar; em produção, conta Apple paga |
| Mosaicos do mapa indisponíveis | Mapa sem fundo; as zonas e o pino continuam | Em produção, fornecedor de mosaicos com contrato |
| Sessão expira | Volta ao login | Sessão de 30 min no portal, por desenho |

## 5. Plano de contingência da demonstração

1. **Ensaiar** a demo completa no site publicado no dia anterior, com as contas de demonstração (palavras-passe no Coolify, nunca no repositório).
2. **Repor** a demonstração no G9 («Repor») antes de começar, para o painel começar limpo.
3. **Ter o vídeo de contingência** gravado a partir do ensaio.
4. **Ter a web local pronta** num portátil (`npm run build && npm start` contra a API publicada), para o caso de a rede do local falhar com o Vercel.
5. **Ter a app instalada** e aberta uma vez nesse dia (o certificado gratuito dura 7 dias).
6. **USSD sem telemóvel:** o simulador `/ussd` mostra o percurso completo e a caixa de SMS.

## 6. Pessoas e acessos

| Acesso | Quem o tem |
|---|---|
| Projecto Vercel | Conta do Victor |
| Repositório do front | GitHub `joissonm1/protecao-rural` |
| Repositório do backend, Coolify e palavras-passe de demonstração | Equipa do backend |
| Conta Apple usada nos builds | Conta gratuita da equipa |

Depois do hackathon: mudar as palavras-passe de demonstração em produção, porque circularam em fotografias.
