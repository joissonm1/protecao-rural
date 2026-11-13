# Decisões

Registo das ambiguidades das telas e do que foi decidido. Data: 13/11/2026.

| # | Tema | Decisão |
|---|---|---|
| 1 | Época diferente entre telas (o G4 estava em 2026/27 e sem DemoBand) | Usar 2018/19 em todas. Data e prefixos só em `src/mocks/constants.ts`. O G4 passa a 2018/19 e mostra a DemoBand. |
| 2 | Não havia lista de sinistros e o G4 tinha painel e rota `/[id]` | Lista + painel lateral + página `/[id]`, com um único componente de detalhe. A lista de sinistros segue o padrão do G4. |
| 3 | "Sinistros (leitura)" do Operador sem rota | Criar `/operador/sinistros`, que reutiliza `features/claims` com `readOnly`. |
| 4 | Confirmação do limite de carteira pelo Gestor (RN-54) sem tela | Modal de confirmação no alerta do G2. Não há tela nova. |
| 5 | Login só em `/gestor/entrar` | Login comum em `/entrar`, com redirecção por perfil. `/gestor/entrar` redirecciona para lá. |
| 6 | Raio de 8 px nos itens de menu não está no DS | Adicionar o token `rounded-nav` (8 px). |
| 7 | Gráficos em SVG desenhado à mão vs Recharts (doc 10) | Usar Recharts com o estilo do design. O gráfico "Principal vs confirmação" do G7 é ilustrativo. |
| 8 | Cores por confirmar com o manual da NOSSA | Centralizar os tokens em `src/app/globals.css`. |
| 9 | Doc Fluxos: os dois ramos dizem "Chuva ≥ 310" | Erro no doc. O ramo que paga é **chuva < 310**; o G5 confirma (195,3 < 310 → paga). |
| 10 | G3 escreve a fórmula com 310 e 125 fixos | Calcular a curva a partir de T e E do produto. |
| 11 | Next 15 vs Next 16 | Next 15, alinhado com o Victor. |
| 12 | Tabs só aparecem no O1 | Não há `Tabs` partilhado. Criar no `features/exceptions` quando se implementar o O1. |
| 13 | Email de demonstração | Usar o do G1: `marta.ngola@nossa.demo`; para o Operador, `paulo.kiala@nossa.demo`. |
| 14 | O alerta "casos em análise" do G2 abre o O1, mas `/operador` era só do perfil O | O Gestor pode abrir `/operador/*` com o seu próprio menu. O Operador continua sem acesso a `/gestor`. |
| 15 | Rota para a confirmação RN-54 | Usar `POST /ops/exceptions/{id}/decision` (o caso já está na fila). Pedir ao Paulo que essa rota aceite o perfil G para o motivo LIMITE_CARTEIRA. |
| 16 | Curva "Escalões" do G3 sem definição | 4 escalões iguais entre E e T: paga 25% no primeiro quarto a partir de T, depois 50%, 75% e 100% (`ceil` da fracção × 4). Só no código, em `components/domain/payout.ts`; confirmar com a NOSSA. |
| 17 | G3 mostra "Taxa máxima = 25" com erro | O seed usa 20 (válido). O erro calcula-se: máximo > `RATE_CAP_PCT` (20, em `mocks/constants.ts`) mostra o texto do design. Também há erro se a taxa comercial passar a máxima. |
| 18 | "Frequência histórica 8 / 44" e "Prémio" do G3 fixos no design | Frequência = épocas do `backtest` com chuva < T, recalculada ao editar T. Prémio = capital máximo × taxa comercial (Kz inteiros, por defeito). |
| 19 | "Descartar rascunho" do G3 | Passa a "Descartar alterações" (repõe o último valor guardado). Não há rota para apagar rascunhos. Sem rascunho, o G3 mostra a versão em vigor só de leitura e "Criar rascunho". Publicar grava antes, se houver alterações. |
| 20 | "Exportar CSV" e "PDF da apólice" do G4 sem rota na API | CSV exporta as linhas da página visível. PDF fica desactivado até a API o gerar. |
| 20 (revisto) | Rótulo do CSV do G4 | "Exportar CSV" passa a "Exportar página (CSV)": exporta só as linhas visíveis. A exportação completa precisa de rota na API. |
| 21 | Mock com 6 apólices e total 1 248 | Seed com 1 248 apólices (6 do design + geradas) para a paginação e os filtros funcionarem. Telefone derivado do número da apólice. |
| 22 | `readOnly` na lista de sinistros | Só muda título ("Sinistros (leitura)") e a base dos links (`/operador/sinistros/[id]`). O painel lateral e o detalhe chegam com o G5. |
| 23 | Número de escalões da curva do G3 | Passa a `curveSteps` em `ProductParams` (2–10, 4 por defeito, campo no G3 só com a curva "Escalões"). Substitui o 4 fixo da decisão 16. A curva em escalões mostra o selo "Ilustrativa" até a NOSSA confirmar. |
| 24 | G5: curva do sinistro e botão da auditoria | O cálculo passo a passo usa a curva linear (o `Claim` não traz a curva; v0.2 é linear). "Ver evidência na auditoria" fica no topo da página e no fim do painel; o Operador (só leitura) não o vê. |
| 24 (revista) | G5: curva do sinistro | O `Claim` traz `curve` (e `curveSteps`). O cálculo passo a passo só é calculado no cliente para a curva linear. Outra curva: usa `calculationDetail` (passos escritos pela API); sem ele mostra só o valor final e o aviso "cálculo detalhado disponível com a API". O botão da auditoria mantém-se como na versão anterior. |
| 25 | G5 sem valor (cobertura < 90%) | `SourceEvidence.rainMm` pode ser `null`: o cartão mostra "—" e "Sem avaliação: cobertura insuficiente" (RN-33). |
| 26 | G9: apólice do texto "Repor" e botão "Injectar" | O texto usa o prefixo de `constants.ts` (2018) e não "NS-PAR-2026". "Injectar e ver na fila do Operador" cria o caso e mostra um aviso com ligação à fila (não navega sozinho). No mock, "Repor seed" só repõe relógio, repetição e casos injectados. |
| 27 | G9: acesso e relógio | `/gestor/demo` dá 404 com `NEXT_PUBLIC_DEMO_MODE=false` (`lib/demo-mode.ts`). O relógio vive no store `stores/demo-clock.ts`; as respostas de `/demo/clock` e `/demo/reset` actualizam-no. |
| 28 | Capturas | `npm run shoot` lê o Chrome de `PLAYWRIGHT_EXECUTABLE_PATH` (vazio = Chromium do Playwright). |
| 29 | Selo "Duplicado rejeitado" na linha temporal do G5 | `TimelineEvent.status` + marcador `{status}` no texto: a `Timeline` troca-o por `StatusBadge` (ícone + palavra). |
| 30 | "Fonte indisponível" no G9 sem ícone | Ícone `CircleX`, o mesmo do estado "Fonte indisponível" do O1, na opção do cartão de falhas. |
| 31 | G6: filtros e "Tentar de novo" com 3/3 | Filtros `estado` e `q` no URL (o design não tem). Os totais vêm do painel (toda a campanha). A tentativa manual do Gestor é permitida depois das 3 automáticas (RN-71); o contador não passa de 3/3. |
| 32 | G6 → G5: sinistros 124, 140 e 152 não existiam | Têm detalhe no mock (não entram na lista do G5, que fica como no design). G5 → G6: `/gestor/pagamentos?q=<ordem>` com o botão "Ver pagamento". |
| 33 | G7: gráfico "Principal vs confirmação" | Reutiliza o `RainChart`, com limiares opcionais, rótulos das séries, rótulos em todos os pontos e anéis de conflito (`markers`). Dados de `GET /admin/sources/comparison` (rota inventada para o mock), ILUSTRATIVOS e marcados com o selo. Conflito = uma fonte abaixo de T e outra não. "Forçar recolha" pede a recolha das fontes com acesso, desde a última recolha até ao relógio simulado; o mock não grava lotes novos. |
| 34 | G8: datas por defeito e filtros | O design mostra 01/03/2019–02/04/2019 mas lista um registo de 2026: sem intervalo por defeito (`de`/`ate` vazios). Search params: `entidade`, `id` (G4 e G5), `de`, `ate`. A cadeia verifica-se ao abrir e no botão. |
| 35 | Exportar CSV em G6–G8 | O design só tem exportação no G4 ("Exportar página (CSV)"); não se acrescenta botão novo nas outras. |
| 36 | `Tabs` do O1 em `components/ui` | O `Tabs` (chips do filtro "Motivo", decisão 12) só é usado no O1 (`reason-chips.tsx`). Movido de `components/ui/tabs.tsx` para `features/exceptions/tabs.tsx`, pela regra "partilhado só com 2+ telas". Voltar a `ui/` se outra tela o usar. A decisão 12 mantém-se como estava. |
| 37 | O1: contagens da fila | O design mostra "Todos · 14" (9 conflito, 3 dados insuficientes, 1 fonte, 1 reclamação, 0 limite), mas lista 5 linhas e o alerta do G2 diz 9/4/1. O seed tem 5 casos (1 por motivo, incluindo o limite de carteira, necessário para a RN-54). Mantém-se o seed; os chips contam os casos reais. Confirmar se a demonstração precisa dos 14. |
| 38 | Capturas O1/O2 e estados do design | Diferenças deliberadas: ícone nos selos de motivo e de resultado (regra do `StatusBadge`), ID do caso sem sublinhado, "Não activa: 0 Kz" em neutro (o design usa verde), linha temporal visível no O2 e justificação sem erro até haver texto. O menu do Operador mantém "Fila de excepções" activo em `/operador/casos/*`; o texto da verificação extra passa a ter "8% abaixo" a negrito, como no design. |
| 39 | Contas demo no deploy (Vercel) | O MSW estava limitado a `NODE_ENV=development`, por isso num deploy não havia API e o login falhava (404 em `/api/v1/auth/login`). Como ainda não há API real, os mocks ficam ligados por defeito em qualquer ambiente; só `NEXT_PUBLIC_API_MOCKING=disabled` os desliga. Não é preciso configurar nada no Vercel. Quando a API real estiver pronta: pôr `disabled` e `NEXT_PUBLIC_API_URL`. |
| 40 | G1: novo ecrã de login (pedido do Gestor do projecto) | Divisão em dois painéis: à esquerda, fundo branco com marca e carrossel de apresentação (3 slides, muda a cada 5 s, pára com rato ou foco em cima, sem movimento automático com "reduzir movimento"; pontos para escolher); à direita, painel azul com o formulário sem cartão. Slide 1 mantém os textos do design; os slides 2 e 3 são texto novo, a confirmar com a NOSSA. Sem "Entrar com Google", "Lembrar-me" nem "Esqueci a palavra-passe" (não existem no produto). Acrescentados: botão mostrar/esconder palavra-passe e, só com `NEXT_PUBLIC_DEMO_MODE`, o aviso com a palavra-passe «demo» e os emails do Gestor e do Operador. Abaixo de 1024 px o carrossel esconde-se e fica só o formulário. Ilustrações em ícones lucide (placeholders até haver ilustração própria). `Field` ganha `labelClassName`. |

