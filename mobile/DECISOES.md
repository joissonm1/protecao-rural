# Decisões da app Expo (para juntar a docs/decisoes.md)

Notas do Victor (app do agricultor). Numeração provisória "A-n"; o coordenador renumera ao juntar.

| # | Ecrã | Ambiguidade | Decisão |
|---|---|---|---|
| A-1 | C1 | O C1 só mostra o registo; "Já tenho conta — entrar" não tem tela. | Modo "entrar" no mesmo ecrã: só o telefone, texto de apoio "Entre com o seu número de telefone. Vai receber um código por SMS." (texto nosso). |
| A-2 | Badges | Sinistro `DADOS_INSUFICIENTES` aparece como "Dados insuf." na web (tabela densa). | Na app do cliente: "Dados em confirmação" (mesma linguagem do aviso "Os dados da sua zona estão a ser confirmados"). |
| A-3 | C1 | `POST /auth/register` não envia código (devolve `Farmer`). | O ecrã chama register e logo a seguir `POST /auth/otp/request`. Com `TELEFONE_JA_REGISTADO` mostra a mensagem e o botão "Entrar com este número". |
| A-4 | C1 | Como achar a persona da demo. | Em modo mock e modo "entrar", alerta "Demonstração: o número 923 456 123 já tem conta e apólice." |
| A-5 | C1b | Onde ver o OTP no telemóvel. | Botão "Abrir a caixa de SMS (simulada)" no cartão de demonstração, abre uma folha com `GET /sms/inbox`. Só em modo mock. |
| A-6 | C1b | O C-Estados "Código OTP errado" é uma tela inteira. | Mantemos o C1b e mostramos o erro da API por baixo das caixas (mensagem já traz "Tem mais N tentativas."). Bloqueio e expiração desactivam "Confirmar". |
| A-7 | Todos | Onde mostrar RN-xx ao agricultor (regra 5). | Componente `ApiErrorAlert`: mensagem humana à vista; "Detalhes" (fechado) mostra "Regra RN-xx · CÓDIGO". |
| A-8 | C2 | O C2 tem um select de município, mas `FarmInput` não leva município (a API calcula-o pelo ponto). | Campo "Município" só de leitura, preenchido a partir do ponto e das regiões de `GET /farms/regions`. |
| A-9 | C2 | Texto quando ainda não há ponto. | "Toque no mapa para marcar a sua lavra." (nosso). |
| A-10 | C2/C-Estados | "Avisar-me quando houver" não tem API. | Só confirmação local: "Pedido registado. Avisamos por SMS quando o seguro chegar à sua zona." Marcar como hipótese a validar. |
| A-11 | C2 | Mapa na web. | `react-native-maps` só no nativo; na web `FarmMap.web.tsx` mostra "Mapa disponível só na app" e os campos Latitude/Longitude ficam sempre visíveis. No nativo, "Escrever as coordenadas à mão" abre os mesmos campos. |
| A-12 | C3 | O C3 usa uma régua deslizante (range) para "Experimente: se chover". | Botões − / + de 10 mm com barra de progresso e acção acessível "ajustável": alvo de toque ≥ 48 px e sem dependência nova. Mesma escala 100–450 mm. |
| A-13 | C3 | "Exemplos: 2012/13 (261 mm) e 2018/19 (195 mm)" está escrito na tela. | As duas épocas mais recentes com `wouldPay` em `history.seasons`; "desde AAAA" = primeira época. |
| A-14 | C3 | Capital escolhido por defeito. | A maior opção de `capitalOptions` (a tela mostra 100 000 seleccionado). Cada troca de capital cria uma simulação (`POST /quotes`). |
| A-15 | C4 | Só um meio de pagamento na tela, mas a demo precisa do caso "carteira sem saldo". | "Pagar com outro número" abre o campo da carteira, com ajuda "Na demonstração, um número a terminar em 000 simula falta de saldo." |
| A-16 | C4 | "Tentar de novo" depois de `FALHADO`. | Volta ao formulário com a mesma apólice `PENDENTE_PAGAMENTO` (não aceita de novo) para poder trocar de número. `APOLICE_DUPLICADA` de uma apólice nossa ainda por pagar → paga essa; senão C-Estados "Esta lavra já está protegida". |
| A-17 | C4 | "Ler as condições completas (v0.2)" não tem tela. | Folha com as secções de `GET /terms/current` e a versão; texto nosso "Ao aceitar, registamos a data, a hora e a versão destas condições." |
| A-18 | C5 | Apólice `PENDENTE_PAGAMENTO` ("Pagar mais tarde"). | Cartão "Falta pagar a sua parte do prémio…" com botão "Pagar X Kz" (carteira do telefone da conta). Textos nossos. |
| A-19 | C5/C6 | Antes de 1/12 não há chuva para mostrar. | "A medição da chuva começa a 1 de Dezembro." (nosso, data da apólice). |
| A-20 | C6 | Fim da época: texto do resultado. | Só com sinistro da API (fase AVALIADA): usa os textos da skill §10 ("Choveu X mm, abaixo do limite. Vai receber Y Kz." / "…acima do limite. Não há pagamento."). Durante a época: "Ainda faltam N semanas. Por agora não há decisão de pagamento…". |
| A-21 | C5/C7 | Rótulo "#C9D8EE" e badge verde sobre azul no cartão da apólice. | `primaryTint` para os rótulos; badge "Activa" com `accent` e texto `primaryHover` (verde só sobre azul). |
| A-22 | C7 | Quando marcar avisos como lidos. | Ao sair do separador Avisos (`POST /notifications/read` sem ids); os pontos "não lida" ficam visíveis durante a visita. Separador mostra o número por ler. |
| A-23 | C7 | "Pagamentos" (skill §6) não tem tela. | Ecrã com dois cartões: Prémio (parte do agricultor/patrocinador com estado) e Indemnização (resultado, pagamento, referência, data). Textos nossos. |
| A-24 | C8 | Etiqueta "Desejável" no cabeçalho do C8. | É anotação do design; não aparece na app. Sucesso: "Reclamação recebida" + texto do aviso da API. |
| A-25 | Início | Separador Início com apólice já activa. | Sem apólice → abre Simular (C3). Com apólice → resumo curto ("Olá, Nome", número, estado, capital, atalhos). |
| A-26 | Sessão | `expiresAt` da API é o prazo de inactividade (deslizante no servidor). | A app conta 30 min sem toques nem pedidos; ao voltar à app verifica. Ao expirar vai para Entrar com "A sua sessão terminou por estar 30 minutos sem actividade." |
| A-27 | Offline | O que guardar. | Só `GET /policies` e `GET /notifications` em AsyncStorage (sem token nem documento), por agricultor; apagado ao sair. Sem rede, as queries devolvem a cópia e a faixa diz "Sem ligação. Mostramos os dados de dd/mm às hh:mm." |
| A-28 | Formatação | `useGrouping: "always"` não é garantido no Hermes. | `src/lib/format.ts` agrupa os milhares à mão (U+00A0), com saída igual ao Intl (20 000 valores comparados; testes da web passam). |
| A-29 | Datas | Fuso "Africa/Luanda" no Intl do Hermes. | A app usa `src/lib/dates.ts` (UTC+1 fixo, sem Intl). |
| A-30 | Demo | Onde ficam relógio, USSD e SMS. | Faixa SIMULADO → "Demonstração": fases Adesão/Época/Resultado (`/demo/client-clock`), simulador USSD, caixa de SMS e "Sair da conta". Mudar de fase refresca todas as queries. |
