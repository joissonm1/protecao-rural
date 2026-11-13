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
