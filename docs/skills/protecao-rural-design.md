---
name: "protecao-rural-design"
description: "Desenhar, rever ou especificar ecrãs da plataforma NOSSA Seguros Protecção Rural (seguro de seca, massango, Cunene) com o design system, as regras v0.2 e o vocabulário da equipa."
---

# Design da Protecção Rural (NOSSA Seguros · Hackathon ITEL 2026)

Esta skill dá-te o contexto que precisas para desenhar a plataforma sem inventar produto. A equipa (Joisson, Victor, Paulo, Carlos) já fechou o produto, as regras e as rotas da API; o design tem de as servir, não de as reinterpretar. Um júri da NOSSA vai avaliar o processo completo (20%), o valor para o cliente (20%), os dados e o risco de base (15%), a segurança e auditoria (10%) e a facilidade de utilização (5%). Um ecrã bonito que esconda a regra, a fonte ou o estado custa pontos; um ecrã simples que mostra "porquê" ganha.

## 1. Antes de desenhar

1. Identifica o perfil (Cliente, Gestor, Operador, ou canal USSD) e o código do ecrã (secção 6). Nunca mistures funcionalidades de perfis diferentes no mesmo ecrã.
2. Identifica a demonstração obrigatória que o ecrã serve (secção 7). Se o ecrã não serve nenhuma demonstração nem nenhum requisito, provavelmente não deve existir.
3. Usa os números da secção 3 apenas como **dados de exemplo**, marcados como provisórios. Nos ecrãs reais estes valores vêm sempre da API.
4. Se faltar informação, classifica-a: **Confirmado** (está nos documentos), **Decisão de design** (tomas tu e explicas), **Hipótese a validar** (marca e não apresentes como facto). Nunca inventes coberturas, valores, prazos ou regras de seguro.

## 2. O produto em 30 segundos

- **Seguro paramétrico de seca** para **massango** (milheto) de sequeiro, **pequenos agricultores familiares** dos municípios de **Ombadja e Cuanhama (Cunene)**, campanha 2026/27.
- **Indicador:** chuva total de **1/12 a 31/3** no píxel CHIRPS da lavra (fonte principal), com uma fonte de confirmação (ERA5-Land ou estação INAMET). O INAMET é a referência nacional segundo o regulamento: mostra sempre de que fonte vem cada valor.
- **Paga sozinho**, sem peritagem, quando a chuva fica abaixo do limiar. O agricultor sabe à partida quanto recebe em cada cenário.
- **Prémio partilhado**: o patrocinador (ex.: programas públicos ou parceiros) paga 60%, o agricultor paga o resto. A adesão pode ser individual ou via cooperativa.
- **Canais:** app (Expo) e portal web responsivo do cliente, simulador USSD/SMS (a maioria dos agricultores do Cunene não tem smartphone), portais web do Gestor e do Operador.
- **Fora do âmbito** (não desenhes como funcionalidade activa): excesso de chuva, outras culturas/regiões, pagamentos reais, início dinâmico e falha de sementeira (retirados na v0.2), previsão por IA, adesão em lote por cooperativa (desejável), reclamação C8 (desejável).

## 3. Números do produto v0.2 (provisórios, exemplo C = 100 000 Kz)

| Parâmetro | Valor |
|---|---|
| Janela de subscrição | 15/09 – 31/10 (fecha antes da monitorização) |
| Janela de cobertura | 1/12 – 31/3 |
| Limiar de activação T | 310 mm (abaixo disto começa a pagar) |
| Limiar de saída E | 185 mm (abaixo disto paga 100%) |
| Indemnização | Capital × (310 − chuva) / 125, entre 0% e 100%, arredondada ao kwanza por defeito |
| Histórico | "Em 8 dos últimos 44 anos este seguro teria pago" (18%) |
| Taxa | 12,9% do capital → prémio 12 900 Kz |
| Divisão | Patrocinador 60% = 7 740 Kz · Agricultor 5 160 Kz |
| Capital | 50 000 ou 100 000 Kz (limites finais da NOSSA pendentes) |
| Épocas de demonstração | 2010/11: 724 mm → 0 Kz · 2012/13: 261 mm → 38 880 Kz · 2018/19: 195 mm → 91 760 Kz |
| Apólice | Número `NS-PAR-<ano>-<6 dígitos>`, congela a versão do produto |
| Pagamento | Carteira móvel (Unitel Money) ou conta; estados PENDENTE → ENVIADO → CONFIRMADO ou FALHADO, até 3 tentativas |

Estes números podem mudar quando a NOSSA entregar limites e fórmula próprios. Em mockups, usa-os e mostra "Valores de demonstração" de forma discreta mas visível.

## 4. Regras que a interface tem de tornar visíveis

Cada regra tem um código RN-xx (documento 02). Mostra o código no portal do Gestor e do Operador e nos detalhes técnicos; nunca no ecrã principal do agricultor.

- **Elegibilidade (RN-01 a RN-07):** conta activa; lavra dentro do polígono de Ombadja/Cuanhama ("Região ainda não coberta" se fora); cultura = massango; data dentro da janela (explica que é para ser justo com todos); sem apólice duplicada para a mesma lavra e campanha; área 0,25 ha – máximo configurado; capital entre mínimo e máximo.
- **Simulação (RN-10 a RN-13):** devolve prémio total, parte do agricultor, parte do patrocinador, limiares, tabela "se chover X mm, recebe Y Kz", histórico "em X de N anos" e explicação simples. Válida 7 dias e nunca depois do fim da janela.
- **Subscrição (RN-20 a RN-25):** a aceitação regista quem, quando e que versão do texto. A apólice só é emitida depois do pagamento (simulado) da parte do agricultor; a parte do patrocinador fica "a receber". Sem anulação com devolução depois de começar a cobertura.
- **Dados (RN-30 a RN-37):** cada valor guarda fonte, versão, data, localização e hash. Valores negativos ou > 300 mm/dia são inválidos. Avaliação automática só com ≥ 90% de dias válidos. Atraso → fonte de contingência → se falhar, análise. **Conflito entre fontes → não paga automaticamente, vai para o Operador.** Dados simulados (modo demo) são sempre marcados.
- **Avaliação (RN-50 a RN-57):** um só sinistro por apólice e janela (idempotência: o segundo pedido mostra "duplicado rejeitado"). Cada sinistro mostra regra, chuva por fonte, T, E, percentagem, valor e hash. Valores acima de um limite de carteira pedem confirmação do Gestor. O cliente é notificado com e sem pagamento.
- **Excepções (RN-80 a RN-84):** motivos `DADOS_INSUFICIENTES`, `FONTE_INDISPONIVEL`, `CONFLITO_FONTES`, `LIMITE_CARTEIRA`, `RECLAMACAO`. O Operador aprova (escolhendo a fonte), recusa ou aguarda (com prazo), sempre com justificação escrita. **O Operador não altera regras nem valores observados**; só escolhe entre evidências que existem.

**Distinção essencial:** a chuva é um *indicador*; a indemnização é uma *decisão* que depende da regra, da qualidade dos dados e da confirmação. Na UI, nunca apresentes "choveu pouco" como "vai receber" antes de a fase estar avaliada. Durante a época mostra "Até hoje choveu X mm; o limite é T mm" e só no fim "Vai receber Y Kz".

## 5. Utilizadores

**Cliente — "Dona Ndapandula" (persona fictícia).** 45 anos, Ombadja, 1,5 ha de massango e feijão-macunde, membro de uma cooperativa apoiada pelo FRESAN. Telemóvel simples ou smartphone partilhado, ligação instável, usa Unitel Money e recebe o Kwenda. Lê pouco português; prefere números grandes, ícones e voz. Medo principal: "pagar e depois não receber nada". O design para ela é **mobile-first**, uma decisão por ecrã, números em Kz grandes, linguagem de conversa, e sempre "quando NÃO recebe".

**Gestor NOSSA.** Técnico de produto/sinistros. Configura o produto e as versões, acompanha carteira, exposição, eventos, pagamentos, fontes de dados e auditoria; corre o modo demonstração. Desktop, sessões longas, precisa de densidade e rastreabilidade (regra, fonte, hash).

**Operador.** Analisa só os casos que o sistema não decidiu. Precisa das evidências das fontes lado a lado e de uma decisão guiada com justificação obrigatória. Não vê configurações do produto.

**Cooperativa e patrocinador** aparecem como dados (quem pagou o quê), não como perfis com login no MVP.

## 6. Mapa de ecrãs e rotas

Legenda de prioridade: [O] obrigatório para as demonstrações · [E] exigido pelo regulamento · [D] desejável.

### Cliente (app Expo + web Next.js com os mesmos ecrãs; a web é o plano B da demo)
| Código | Rota web | Conteúdo mínimo | API |
|---|---|---|---|
| C1 [O] | `/entrar` | Nome, telefone, n.º de documento (fictício), OTP simulado (aparece na caixa de SMS simulada) | `/auth/register`, `/auth/otp/*` |
| C2 [O] | `/lavra` | Marcar a lavra no mapa (Leaflet) ou coordenadas, área (ha), cultura massango, município; erro se fora da região | `/farms` |
| C3 [O] | `/simular` | Escolher capital → prémio, parte do agricultor/patrocinador, T e E, tabela "se chover X mm recebe Y Kz", "em 8 de 44 anos teria pago", explicação simples | `/products/active`, `/quotes` |
| C4 [O+E] | `/adesao/[quoteId]` | Condições em linguagem simples (o que paga, quando, como se mede, quando não paga, risco de base), "Aceito", pagamento simulado | `/terms/current`, `/quotes/{id}/accept`, `/policies/{id}/premium-payment` |
| C5 [O] | `/apolices/[id]` | N.º da apólice, estado, capital, janela, limiares, fonte de dados, "Descarregar PDF" | `/policies*`, `/policies/{id}/pdf` |
| C6 [E] | `/chuva/[policyId]` | Chuva acumulada desde 1/12 vs normal até à data vs T e E; gráfico por década; última actualização e fonte | `/policies/{id}/index` |
| C7 [O] | `/notificacoes` | Mensagens (apólice emitida, alertas, resultado, pagamento); estado da indemnização com valor e referência | `/notifications`, `/policies/{id}/claims` |
| C8 [D] | `/reclamacao` | "Perdi a colheita e não recebi" → caso para o Operador | `/complaints` |

App: pilha de entrada `Entrar → Otp → Lavra`; separadores **Início** (Simular → Condições → Pagamento → Apólice emitida), **Apólice** (Apólice + PDF · Chuva), **Avisos** (Notificações · Pagamentos).

### Simulador USSD (`/ussd`)
Um telefone no ecrã: marcar `*123#`, navegar no menu, ver os SMS recebidos ao lado. Cada ecrã ≤ 160 caracteres, **sem acentos**, sessão expira em 180 s. O código e o nome do serviço são ilustrativos.
```
CON NOSSA RURAL - Seguro de Seca
1. Simular 2. Aderir 3. Minha apolice 4. Pagamentos 0. Sair
1 → CON Capital a segurar: 1. 50 000 Kz 2. 100 000 Kz
1*2 → END Premio 12 900 Kz. Paga 5 160 Kz (patrocinador paga o resto). Recebe se chover menos de 310 mm (Dez-Mar).
2 → CON Lavra registada: Ombadja. Capital 100 000 Kz. Pagar 5 160 Kz? 1. Sim 2. Nao
2*1 → END Pagamento enviado. Vai receber SMS com o n.o da apolice.
3 → END Apolice NS-PAR-2026-000123 ACTIVA. Chuva desde 1/12: 142 mm (normal 168).
4 → END Indemnizacao 38 880 Kz CONFIRMADA. Ref. P-77812.
```

### Gestor (web, `/gestor/*`)
| Código | Rota | Conteúdo mínimo |
|---|---|---|
| G1 [E] | `/gestor/entrar` | Login email + palavra-passe, perfil, sessão (o mesmo login serve o Operador) |
| G2 [O] | `/gestor` | Apólices activas, capital exposto, prémios (agricultor vs patrocinador), eventos, indemnizações, pagamentos por estado, alertas de dados, casos em análise |
| G3 [E] | `/gestor/produto` | Janela, T, E, curva (linear/escalões), capital mín./máx., taxa, subsídio, janela de subscrição; criar e publicar versão (as apólices antigas mantêm a sua) |
| G4 [O] | `/gestor/carteira` | Lista com filtros (estado, município); detalhe com histórico de estados |
| G5 [O] | `/gestor/sinistros` | Por sinistro: regra RN-xx, chuva por fonte, T, E, cálculo passo a passo, evidência (fonte, versão, datas, hash), estado |
| G6 [O] | `/gestor/pagamentos` | Ordens, estados, tentativas (máx. 3), referência, "Tentar de novo" |
| G7 [O] | `/gestor/fontes` | Última recolha por fonte, atrasos, falhas, cobertura (% dias válidos), comparação principal vs confirmação |
| G8 [E] | `/gestor/auditoria` | Registo de operações, decisões, erros e mudanças de estado; filtros; "Verificar cadeia de hash" |
| G9 [O] | `/gestor/demo` | Relógio simulado (fixar/avançar), repetir época (2010/11 normal, 2018/19 seca, 2023/24 perto do limiar), injectar falha, avaliar janela, repor — sempre com etiqueta **SIMULADO** |

### Operador (web, `/operador/*`)
| Código | Rota | Conteúdo mínimo |
|---|---|---|
| O1 [O] | `/operador` | Fila de excepções por motivo, com idade do caso e prazo |
| O2 [O] | `/operador/casos/[id]` | Evidências das fontes lado a lado; decisão aprovar (com fonte escolhida) / recusar / aguardar (com prazo); justificação obrigatória; regras e valores só de leitura |

A protecção de rotas existe no frontend **e** na API: um Gestor nunca vê o menu do Operador e vice-versa (excepto G5, que ambos lêem).

## 7. As 10 demonstrações obrigatórias → ecrãs

1 Registar cliente e localização → C1, C2 · 2 Simular → C3 · 3 Aceitar e pagar o prémio → C4 · 4 Emitir e consultar apólice → C5, G4 · 5 Dado climático externo → G7, G9 · 6 Sem activação e com activação → G9, G5 · 7 Calcular a indemnização → G5 · 8 Pagar e notificar → G6, C7, USSD · 9 Evento, regra e evidência no painel → G2, G5 · 10 Falha de dados ou duplicado → G9, O1, O2, G8.

Ao desenhar, garante que cada demonstração cabe num percurso contínuo e que o júri vê a ligação (ex.: depois de G9 "Repetir 2018/19", G5 mostra o sinistro e C7 a notificação).

## 8. Identidade visual

**Origem das cores.** A NOSSA Seguros não publica um manual de marca acessível. As cores base foram **extraídas dos slides oficiais da reunião de abertura do hackathon** (identidade "Hackathon NOSSA · Protecção Rural"). Antes da entrega final, confirmar com o manual da NOSSA; até lá, trata-as como "identidade do hackathon".

| Token | HEX | Origem | Uso |
|---|---|---|---|
| `primary` Azul NOSSA | `#003573` | Extraída | Títulos, botão principal, navegação activa, cabeçalho do portal, barras de dados neutros |
| `primary-hover` | `#002A5C` | Derivada | Hover/pressed do botão principal |
| `primary-tint` | `#DBE7F6` | Extraída | Chips, linhas seleccionadas, fundo de destaques informativos, trilho de barras |
| `accent` Verde Hackathon | `#00C800` | Extraída | Só sobre azul (5,3:1) ou em ícones/ilustração; **nunca como texto sobre branco** (2,3:1) |
| `secondary` Verde Massango | `#2F6B3A` | Derivada | Elementos agrícolas: lavra no mapa, ícones de cultura, cabeçalho da secção "A sua lavra" |
| `accent-tint` | `#E3FAE5` | Extraída | Fundo de "tudo bem" e destaque positivo |
| `background` | `#F3F8FB` | Extraída | Fundo da aplicação |
| `surface` | `#FFFFFF` | — | Cartões, tabelas, folhas |
| `border` | `#D5DEE8` | Derivada | Divisórias e contornos de inputs (usar `#7A8594` no input em foco/erro para 3:1) |
| `text-primary` | `#1F3047` | Extraída | Texto principal (12,5:1) |
| `text-secondary` | `#5B6676` | Derivada de `#606B7C` | Texto de apoio, legendas (5,4:1 sobre o fundo) |
| `success` | `#12803C` / tint `#E3FAE5` | Derivada | Pago, confirmado, dados válidos |
| `warning` | `#B54708` / tint `#FEF3E2` | Derivada | Abaixo do limiar, atraso de dados, aguarda, prazo |
| `error` | `#B42318` / tint `#FDECEA` | Derivada | Falhado, recusado, dado inválido, fora da região |
| `info` | `#1D63C7` / tint `#E8F1FC` | Derivada | Em análise, informação, ajuda |
| `chart-rain` | `#2B7BD8` | Derivada | Barras/linha da chuva observada (só gráfico; 4,3:1) |
| `chart-normal` | `#8A97A8` tracejado | Derivada | Chuva normal até à data |
| `chart-T` / `chart-E` | `#B54708` / `#B42318` tracejados | Derivadas | Linhas dos limiares, sempre com etiqueta escrita "Limite 310 mm" |

**Regras de cor.** O azul é a marca; o verde é a terra, não o fundo. Proporção aproximada: 70% neutros, 20% azul, 10% verdes e semânticas. Estados nunca dependem só da cor: usa ícone + palavra ("Pago", "Em análise"). O modo demonstração usa uma faixa listrada âmbar com a palavra SIMULADO.

**Tipografia.** *Plus Jakarta Sans* para Display e títulos (geométrica, próxima dos slides oficiais); *Inter* para texto, tabelas e números, com `font-variant-numeric: tabular-nums` em valores e mm. Escala (mobile / desktop): Display 32/44 · H1 26/32 · H2 20/24 · H3 17/18 · Body 16/15 · Small 14/13 · Caption 12 · Label 13 semibold, maiúsculas com 0,06em só em etiquetas de secção (como "PONTO 3 · O DESAFIO" nos slides). No cliente o corpo é **16 px no mínimo** e os valores em Kz são grandes (28–36 px).

**Espaço e forma.** Base 4 px (4, 8, 12, 16, 24, 32, 48, 64). Raio 12 px em cartões, 10 px em botões e inputs, 999 px em chips. Sombra só para camadas (modal, drawer, menu). Áreas de toque ≥ 48 px no cliente, ≥ 40 px no portal. Grelha: mobile 4 colunas, margem 16; tablet 8, margem 24; desktop 12, largura máx. 1280, menu lateral 248 px.

**Ícones.** Um só conjunto de traço (ex.: Lucide), 1,75 px. Ícones de domínio: gota (chuva), espiga (massango), escudo (apólice), carteira (pagamento), satélite e estação (fontes), cadeado/elo (auditoria).

## 9. Componentes e estados

Cada componente existe porque um ecrã o usa. Todos têm os estados default, hover, focus (anel 2 px `#1D63C7` com 2 px de afastamento), active, disabled, loading, error e success.

- **Botão** primário (azul), secundário (contorno), terciário (texto), perigo (só Operador "Recusar"). Loading mantém a largura e mostra spinner + verbo no gerúndio ("A pagar…").
- **Input, select, radio e checkbox** com label sempre visível, ajuda por baixo e erro com ícone + frase que diz como corrigir.
- **Selector de capital** (cliente): 2 cartões grandes de rádio (50 000 / 100 000 Kz) em vez de um campo livre.
- **Mapa da lavra** (Leaflet): pino arrastável, polígono da região coberta sombreado, botão "Usar a minha localização", entrada manual de coordenadas como alternativa, erro "Região ainda não coberta".
- **Tabela de indemnização**: linhas "Se chover…" → "Recebe…" (≥ 310 mm → 0 Kz; 250 mm; 185 mm ou menos → capital), com a linha do cenário actual destacada.
- **Medidor de chuva** (C6/C5): barra horizontal com chuva acumulada, marcadores T e E com etiquetas, valor normal até à data, texto "Até hoje choveu 142 mm. O normal até hoje é 168 mm."
- **Histórico de 44 anos**: grelha de 44 pequenas barras (anos), as 8 que teriam pago a cor `warning`, com 2018/19 e 2012/13 anotados.
- **Cartão de apólice**: número, estado, capital, cobertura 1/12–31/3, fonte, PDF.
- **Badges de estado** (texto + ícone): apólice `PENDENTE_PAGAMENTO`, `ACTIVA`, `TERMINADA`; sinistro `SEM_PAGAMENTO`, `APROVADO`, `EM_ANALISE`, `RECUSADO`, `DUPLICADO_REJEITADO`; pagamento `PENDENTE`, `ENVIADO`, `CONFIRMADO`, `FALHADO`.
- **Linha temporal** do processo (apólice → monitorização → avaliação → pagamento) no cliente e no detalhe do Gestor.
- **Cartão de evidência** (G5/O2): por fonte, chuva total, % dias válidos, versão do conjunto, hash curto copiável, decisão que essa fonte daria.
- **KPI tile, tabela com filtros e paginação, drawer de detalhe, modal de confirmação, toast, alerta inline, skeleton, estado vazio, estado offline** (cliente: "Sem ligação. Mostramos os dados de dd/mm às hh:mm.").
- **Faixa SIMULADO** e **telefone USSD** (ecrã monocromático, teclado numérico, contador de 180 s, caixa de SMS ao lado).

Não cries componentes para preencher uma lista: upload de ficheiros e breadcrumbs, por exemplo, só se um ecrã precisar.

## 10. Linguagem (português de Angola, grafia dos documentos)

Usa a grafia da equipa: *protecção, activação, actividade, excepção, acção*. Fala com o agricultor por "você" e frases curtas. Termos fixos: **lavra** (não "propriedade"), **massango**, **prémio**, **capital seguro**, **apólice**, **indemnização**, **patrocinador**, **cooperativa**, **limite** para o agricultor e **limiar de activação/saída** no portal, **Kz** depois do número com espaço fino nos milhares (`5 160 Kz`). Datas `dd/mm/aaaa`, hora de Angola.

Textos-base do agricultor (o Carlos revê; usa-os, não reescrevas o sentido):
- Explicação: "Este seguro protege o seu massango contra a falta de chuva. Medimos a chuva na sua zona com satélite e confirmamos com outra fonte. Se de Dezembro a Março chover menos de 310 mm, recebe dinheiro. Quanto menos chover, mais recebe. Não precisa de chamar ninguém: o pagamento chega ao seu telemóvel."
- Risco de base (obrigatório em C3/C4): "O seguro olha para a chuva da zona, não para a sua lavra. Pode chover pouco na sua lavra e mais na zona medida. Se isso acontecer, pode reclamar e o caso é analisado."
- Notificações: "As chuvas da sua zona estão a ser medidas. A protecção está activa." · "Até hoje choveu X mm. O limite é 310 mm." · "Choveu X mm, acima do limite. Não há pagamento." · "Choveu X mm, abaixo do limite. Vai receber Y Kz." · "Recebeu Y Kz. Referência R." · "Os dados da sua zona estão a ser confirmados. Resposta até dd/mm."

## 11. Estados e caminhos alternativos a desenhar

Não entregues só o caminho feliz. Para cada fluxo inclui: campo inválido, OTP errado/expirado, lavra fora da região, janela de subscrição fechada, apólice duplicada, simulação expirada (7 dias), pagamento do prémio falhado ou pendente, sem ligação, dados atrasados, conflito de fontes (Em análise), sinistro duplicado rejeitado, pagamento FALHADO após 3 tentativas, sessão expirada, acesso a rota de outro perfil (403 com volta ao início do próprio perfil), listas vazias. Erros da API chegam como `{ code, message, rule }`: mostra a mensagem humana e, no portal, a regra.

## 12. Responsividade e desempenho

- **Cliente:** desenha primeiro em 360 × 800. Navegação inferior de 3 separadores na app; no web móvel o mesmo, e no desktop uma coluna central de 560 px com o resumo da apólice ao lado. Imagens leves, skeletons, guarda a última apólice e as notificações para ver offline.
- **Gestor/Operador:** desenho para 1440, adapta a 1024 (menu recolhe para ícones) e a tablet 768 (menu em drawer, tabelas passam a listas de cartões com os 3 campos-chave).
- **USSD:** fiel às limitações reais; não "embelezes" o texto do menu.

## 13. Dados de demonstração

Usa sempre os mesmos dados fictícios para a história ser coerente: Dona Ndapandula Shikongo, +244 9xx xxx 123, documento fictício, lavra de 1,5 ha em Ombadja, apólice NS-PAR-2026-000123, capital 100 000 Kz. Para a carteira do Gestor, gera números plausíveis e escreve "Dados fictícios de demonstração" — nunca apresentes como estatísticas reais da NOSSA.

## 14. Revisão antes de entregar

- Cada ecrã tem código, perfil, demonstração ou requisito que serve.
- O agricultor vê sempre: quanto paga, quanto pode receber, quando não recebe, de onde vêm os dados.
- O Gestor/Operador vê sempre: regra RN-xx, fonte, versão, hash, estado e quem decidiu.
- Contraste AA (texto ≥ 4,5:1, elementos gráficos ≥ 3:1), foco visível, labels, estados com texto.
- Nenhum valor de produto escrito como definitivo; nenhuma funcionalidade fora do âmbito apresentada como activa.
- Sem gradientes pesados nem animações contínuas; microinteracções curtas (150–250 ms, ease-out), contagem animada só nos KPI ao entrar.

## 15. Handoff

A web é Next.js + TypeScript + Tailwind (Recharts para gráficos, Leaflet para mapas); a app é Expo. Exporta os tokens da secção 8 como variáveis CSS / `tailwind.config` (`colors.primary.DEFAULT = '#003573'`, etc.) e partilha-os em `shared/` para web e mobile usarem o mesmo guia. Nas especificações, indica para cada ecrã: rota, API, estados, dados que vêm da API (nunca escritos no código) e a regra RN-xx que cada mensagem de erro representa.