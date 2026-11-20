# Guia das telas · Protecção Rural

Este guia explica o que é cada tela do portal, o que contém e para que serve. Foi escrito para quem entra no projecto e quer perceber o conjunto antes de abrir o código.

## 1. O que é o produto

**Protecção Rural** é um protótipo do Hackathon NOSSA Seguros · ITEL 2026: um **seguro paramétrico de seca** para o massango (milho miúdo) no Cunene (Ombadja e Cuanhama).

"Paramétrico" quer dizer que **não se avalia o prejuízo na lavra**. Mede-se a chuva por satélite e, se chover pouco, o seguro paga automaticamente.

- **Época:** chuva acumulada de 1/12 a 31/3. A demonstração usa a época **2018/19** (dados fictícios).
- **Limiar de activação (T) = 310 mm.** Se a chuva acumulada ficar **abaixo** de T, começa a pagar.
- **Limiar de saída (E) = 185 mm.** Abaixo de E, paga 100% do capital.
- **Entre T e E** o pagamento sobe de forma linear (curva "Linear"). O G3 também permite a curva "Escalões", ainda ilustrativa.
- **Fonte principal:** CHIRPS (satélite). **Confirmação:** ERA5-Land. Se as duas discordam, o sistema **não paga sozinho** e o caso vai para uma pessoa decidir.
- **Dinheiro:** em Kz inteiros (RN-57). Os códigos `RN-xx` são as regras de negócio e aparecem junto de cada decisão, estado ou evento.

Exemplo da demonstração (sinistro SN-2019-000123): chuva 195,3 mm, que é menor que 310, por isso paga 91 760 Kz.

## 2. Quem usa o quê

| Perfil | Quem é | Entra por | Para quê |
|---|---|---|---|
| **Gestor (G)** | Gestora da NOSSA (Marta Ngola) | `/entrar` | Configura o produto, acompanha a carteira, os pagamentos, as fontes e a auditoria |
| **Operador (O)** | Operador (Paulo Kiala) | `/entrar` | Decide os casos de excepção que o sistema não resolve sozinho |
| **Público** | Qualquer visitante | `/` | Landing: explica o seguro, simulador, protecções, perguntas e botões para descarregar a app |
| **Cliente (C)** | Agricultor | App (Android/iOS) ou `/cliente/entrar` | Simula, contrata, paga e acompanha o seu seguro (obra do Victor). A landing anuncia a app; o cliente web continua a existir |
| **USSD** | Agricultor sem smartphone | `/ussd` | Simulador do menu `*123#` |

Login de demonstração do Gestor e do Operador: palavra-passe `demo`, emails `marta.ngola@nossa.demo` e `paulo.kiala@nossa.demo`. O cliente entra com o telefone `923456123` e um código que aparece na "caixa de SMS simulada".

O Gestor também pode abrir as telas do Operador. O Operador nunca abre as do Gestor.

## 3. Estrutura comum das telas do portal

- **Faixa listrada âmbar** no topo: "AMBIENTE DE DEMONSTRAÇÃO · DADOS FICTÍCIOS · RELÓGIO SIMULADO …". É obrigatória em todas as telas.
- **Barra lateral fixa** à esquerda, com o menu do perfil e o cartão do utilizador com o botão Sair. Só o conteúdo faz scroll.
- **Cabeçalho da página:** trilho de navegação, título e acções.
- **Selos de estado** (`StatusBadge`): sempre com ícone e palavra, nunca só cor.
- **Etiquetas de regra** (`RuleTag`): mostram o `RN-xx` da regra em causa.
- **Sessão:** expira após 30 minutos sem actividade.

## 4. Telas do Gestor

### G1 · Entrar (`/entrar`)
Login comum de Gestor e Operador. Cada perfil é enviado para a sua página inicial.
- **Esquerda (fundo branco):** carrossel de apresentação com 3 slides que mudam sozinhos a cada 5 s e param com o rato por cima.
- **Direita (azul):** email e palavra-passe dentro das caixas, botão para mostrar a palavra-passe e o botão Entrar.
- **Aviso de demonstração:** mostra a palavra-passe «demo» e os dois emails.
- **Segurança simulada:** 5 tentativas falhadas bloqueiam o acesso 15 minutos.

### G2 · Painel (`/gestor`)
Visão geral da carteira: o ecrã onde o Gestor vê, num relance, se algo precisa de atenção.
- **4 indicadores:** apólices activas (1 248, por localidade), capital exposto, prémios (parte do agricultor e do patrocinador) e indemnizações (com o rácio de sinistralidade).
- **Chuva acumulada · píxeis da carteira:** gráfico da chuva medida contra a normal 1981–2024, com selos CHIRPS v3 e ERA5-Land.
- **Precisa de atenção:** alertas clicáveis. Os quatro de demonstração são:
  - casos em análise, que abre a fila do Operador;
  - fonte atrasada, com contingência pronta (RN-34);
  - pagamentos falhados após 3 tentativas (RN-71);
  - limite de carteira, que abre o **modal de confirmação RN-54**.
- **Pagamentos por estado:** barra e tabela (Confirmado, Enviado, Pendente, Falhado), com número e valor.
- **Eventos recentes:** os últimos sinistros, com apólice, chuva, regra, valor e estado.
- **Modal RN-54:** o Gestor confirma ou recusa quando um lote ultrapassa 30% da carteira. A decisão fica registada.

### G3 · Produto e versões (`/gestor/produto`)
Onde se **define o seguro**. É a única tela que muda as regras do produto.
- **Parâmetros:** janela da época (início e fim), fonte principal e de confirmação, limiar de activação (T) e de saída (E), curva e número de escalões, capital mínimo e máximo, taxa comercial, subsídio do patrocinador, abertura e fecho da subscrição e taxa máxima.
- **Curva de indemnização:** gráfico calculado a partir de T e E, com a fórmula escrita por baixo.
- **Impacto estimado:** frequência histórica (épocas do backtest com chuva abaixo de T) e prémio (capital máximo × taxa comercial). Recalcula ao editar.
- **Versões:** lista com os estados Rascunho, Em vigor e Arquivada.
- **Fluxo de edição:** a versão em vigor só se lê. "Criar rascunho" abre a edição, e "Publicar" grava e põe a versão em vigor.
- **Validações:** por exemplo, taxa máxima acima de 20% dá erro.
- **Pendente da NOSSA:** limites de capital e curva "Escalões" (selo "Ilustrativa").

### G4 · Carteira (`/gestor/carteira` e `/gestor/carteira/[id]`)
Lista de todas as **apólices** (1 248 no seed).
- **Lista:** pesquisa, filtros e paginação, guardados no URL. Colunas: apólice (`NS-PAR-2018-…`), cliente, município, capital, estado, data de emissão e versão do produto.
- **Painel lateral:** ao seleccionar uma linha abre o detalhe sem sair da lista.
- **Página `/[id]`:** o mesmo detalhe, em ecrã inteiro. Inclui o histórico de estados da apólice.
- **Exportar página (CSV):** exporta só as linhas visíveis.
- **PDF da apólice:** desactivado até a API o gerar.

### G5 · Sinistros (`/gestor/sinistros` e `/gestor/sinistros/[id]`)
Cada **sinistro** é uma apólice cuja chuva ficou abaixo do limiar.
- **Lista:** igual ao padrão da Carteira, com painel lateral e página `/[id]`.
- **Detalhe do sinistro:**
  - **Evidências por fonte:** CHIRPS e ERA5-Land, com mm, dias válidos, versão do dado e hash de integridade (impressão digital do dado).
  - **Cálculo passo a passo:** chuva, limiar, saída, percentagem e valor em Kz.
  - **Linha temporal:** cada evento com data, estado e regra.
- **Casos especiais:**
  - sem avaliação quando a cobertura de dados fica abaixo de 90% (RN-33);
  - "Duplicado rejeitado" (RN-51);
  - "Ver evidência na auditoria" (só o Gestor) e "Ver pagamento", que salta para o G6.

### G6 · Pagamentos (`/gestor/pagamentos`)
Acompanha o **dinheiro enviado** aos agricultores (Unitel Money, simulado).
- **Totais** de toda a campanha por estado.
- **Tabela** de ordens de pagamento (`PG-2019-…`), com colunas ordem, sinistro, cliente, valor, estado, tentativas e referência. Filtros `estado` e `q` no URL.
- **"Tentar de novo":** o sistema tenta 3 vezes sozinho (RN-71). Depois disso, o Gestor pode tentar manualmente. O contador não passa de 3/3.
- **Ligação** ao sinistro respectivo.

### G7 · Fontes de dados (`/gestor/fontes`)
Mostra **de onde vêm os dados de chuva** e se estão saudáveis.
- **Cartões das fontes:** CHIRPS v3, ERA5-Land e INAMET · Ondjiva. Cada um tem estado, última recolha, atraso e versão. Os estados incluem "Fonte indisponível" e "atrasada".
- **Comparação de fontes ("Principal vs confirmação"):** gráfico com os valores das duas fontes. Anel de conflito quando uma está abaixo de T e a outra não. **Ilustrativo** (rota inventada só no mock).
- **Últimas observações gravadas:** tabela com data, fonte, píxel, mm, versão, hash do lote e validação.
- **Forçar recolha:** pede nova recolha das fontes com acesso, do último ponto até ao relógio simulado.

### G8 · Auditoria (`/gestor/auditoria`)
**Registo imutável** de tudo o que aconteceu. É exigência do regulamento do hackathon.
- **Tabela de registos:** data e hora, actor, operação, entidade, regra, hash e hash anterior.
- **Filtros** no URL: entidade (apólice, sinistro, …), identificador, intervalo de datas.
- **Cadeia íntegra:** cada registo guarda o hash do anterior. A tela verifica a cadeia ao abrir e ao carregar no botão. Se alguém alterasse um registo, a verificação falharia.
- **Chegada directa:** a partir do G4 e do G5 via "Ver evidência na auditoria".

### G9 · Modo demonstração (`/gestor/demo`)
Painel de **controlo da apresentação**. Tudo o que está aqui é **simulado**, marcado e nunca se mistura com dados reais (RN-37). Fica escondido com `NEXT_PUBLIC_DEMO_MODE=false`.
- **Relógio do sistema:** data simulada, com "Fixar data" e atalhos (+1 década, +1 mês, ir para 01/04).
- **Repetir uma época histórica:** escolhe-se, por exemplo, 2010/11 (normal), 2018/19 (seca) ou 2023/24 (perto do limiar). Avançam as décadas e o painel mostra a chuva. "Avaliar a janela agora" calcula; repetir mostra «duplicado rejeitado».
- **Injectar falha de dados:** fonte indisponível, dias em falta, valor inválido ou conflito de fontes. "Injectar e ver na fila do Operador" cria o caso e mostra uma ligação.
- **Repor a demonstração:** volta ao estado inicial (relógio, repetição e casos injectados).

## 5. Telas do Operador

O Operador **decide casos que o sistema não resolve sozinho**. Não altera regras nem valores do produto.

### O1 · Fila de excepções (`/operador`)
Lista de casos à espera de decisão.
- **Filtro por motivo** (chips com contagem): Conflito de fontes, Dados insuficientes, Fonte indisponível, Reclamação e Limite de carteira.
- **Tabela:** caso, motivo, apólice e localidade, evidência (por exemplo "298,0 / 322,4 mm"), há quanto tempo, prazo e botão **Analisar**.
- **Limite de carteira:** aparece só para leitura. Quem decide é o Gestor (RN-54).

### O2 · Caso e decisão (`/operador/casos/[id]`)
Resolve um caso.
- **Cabeçalho:** motivo com a regra (por exemplo RN-36), apólice, agricultor e capital.
- **Aviso** do que o sistema fez e do que se pede.
- **Evidências lado a lado:** uma carta por fonte (mm, dias válidos, versão, hash, "Activa: 9,60% → 9 600 Kz" ou "Não activa"), mais uma **verificação extra** de apoio (por exemplo o índice NDVI).
- **Decisão do operador:** Aprovar (pagar com a fonte escolhida), Recusar (o cliente é notificado) ou Aguardar dados (define prazo).
- **Justificação:** obrigatória, com pelo menos 20 caracteres (RN-81).
- **Linha temporal** e registo na auditoria com o nome de quem decidiu.

### Sinistros (leitura) (`/operador/sinistros`)
Os mesmos ecrãs do G5, **só para ler**.

## 6. Telas do Cliente (Victor)

**App (Expo):** abertura animada, introdução em 3 passos no primeiro arranque, Início com o estado da protecção em palavras e seis atalhos, As minhas lavras, Perfil e definições (avisos, ajuda, sair). As telas C1–C8 abaixo existem na web e na app (decisões 110 e 114).

Entrada por telefone e código de 6 números (o código vê-se na caixa de SMS simulada).

| Rota | Tela | O que faz |
|---|---|---|
| `/cliente/entrar` | Entrar e registar | Telefone, ou registo com nome, telefone e documento |
| `/cliente/codigo` | Código | Introduz o código de 6 números |
| `/cliente` | Início | Estado da protecção («O seu massango está protegido» ou «Falta pagar o prémio»), quanto pode receber, quando não recebe e a chuva na zona |
| `/lavra` | A minha lavra | Localização e região (diz se a região ainda não é coberta) |
| `/simular` | Simular o seguro | Escolhe o capital e vê o prémio e a indemnização |
| `/adesao/[quoteId]` | Condições do seguro | Aceita as condições e paga o prémio (Unitel Money, simulado) |
| `/adesao/[quoteId]/emitida` | Apólice emitida | Confirmação |
| `/apolices` e `/apolices/[id]` | As minhas apólices | Lista e detalhe; `/imprimir` abre a versão para imprimir |
| `/chuva/[policyId]` | Chuva na minha zona | Chuva acumulada da época e fonte de cada valor |
| `/notificacoes` | Avisos | Mensagens e SMS recebidos |
| `/reclamacao` | Fazer uma reclamação | Cria um caso que chega à fila do Operador |

**USSD (`/ussd`):** simulador de telemóvel básico para o menu `*123#`, sem login.

## 7. O fluxo completo de ponta a ponta

1. **Gestor** define e publica o produto (G3).
2. **Cliente** regista-se, simula, aceita e paga. A apólice é emitida (C1 a C5).
3. **O sistema** recolhe a chuva (G7), avalia a janela e calcula o sinistro (G5).
4. **Se as fontes concordam**, o pagamento é automático e o cliente é avisado por SMS (G6, C7, USSD).
5. **Se as fontes discordam**, ou faltam dados, o caso vai para a fila do **Operador** (O1 e O2).
6. **Tudo fica registado** na auditoria, com cadeia de hashes (G8).
7. O **Gestor** acompanha tudo no painel (G2) e usa o Modo demonstração (G9) para a apresentação.

## 8. Como correr e o que é simulado

- `npm run dev` abre http://localhost:3000. Os dados vêm de um **backend fictício** (MSW) que corre no próprio browser.
- O mesmo vale para o Vercel: não há API real, e **ao recarregar a página os dados voltam ao início**.
- Quando houver API real: `NEXT_PUBLIC_API_MOCKING=disabled` e definir `NEXT_PUBLIC_API_URL`.
- Mais detalhe técnico: `CLAUDE.md`, `docs/architecture.md`, `docs/data-layer.md`, `docs/design-system.md`, `docs/conventions.md` e `docs/decisoes.md`.

## 9. Pendente

- Ligar ao OpenAPI real (v0.1, 16/11) e desligar o MSW.
- Confirmar com a NOSSA: cores, curva "Escalões" e limites de capital.
- A API deve gerar o PDF da apólice, a exportação completa do CSV e a comparação de fontes (hoje só no mock).
