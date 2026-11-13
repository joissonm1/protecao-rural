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
| 21 | Mock com 6 apólices e total 1 248 | Seed com 1 248 apólices (6 do design + geradas) para a paginação e os filtros funcionarem. Telefone derivado do número da apólice. |
| 22 | `readOnly` na lista de sinistros | Só muda título ("Sinistros (leitura)") e a base dos links (`/operador/sinistros/[id]`). O painel lateral e o detalhe chegam com o G5. |
| 20 (revisto) | Rótulo do CSV do G4 | "Exportar CSV" passa a "Exportar página (CSV)": exporta só as linhas visíveis. A exportação completa precisa de rota na API. |
| 23 | Número de escalões da curva do G3 | Passa a `curveSteps` em `ProductParams` (2–10, 4 por defeito, campo no G3 só com a curva "Escalões"). Substitui o 4 fixo da decisão 16. A curva em escalões mostra o selo "Ilustrativa" até a NOSSA confirmar. |
| 24 | G5: curva do sinistro e botão da auditoria | O cálculo passo a passo usa a curva linear (o `Claim` não traz a curva; v0.2 é linear). "Ver evidência na auditoria" fica no topo da página e no fim do painel; o Operador (só leitura) não o vê. |
| 25 | G5 sem valor (cobertura < 90%) | `SourceEvidence.rainMm` pode ser `null`: o cartão mostra "—" e "Sem avaliação: cobertura insuficiente" (RN-33). |
| 26 | G9: apólice do texto "Repor" e botão "Injectar" | O texto usa o prefixo de `constants.ts` (2018) e não "NS-PAR-2026". "Injectar e ver na fila do Operador" cria o caso e mostra um aviso com ligação à fila (não navega sozinho). No mock, "Repor seed" só repõe relógio, repetição e casos injectados. |
| 27 | G9: acesso e relógio | `/gestor/demo` dá 404 com `NEXT_PUBLIC_DEMO_MODE=false` (`lib/demo-mode.ts`). O relógio vive no store `stores/demo-clock.ts`; as respostas de `/demo/clock` e `/demo/reset` actualizam-no. |
| 28 | Capturas | `npm run shoot` lê o Chrome de `PLAYWRIGHT_EXECUTABLE_PATH` (vazio = Chromium do Playwright). |

