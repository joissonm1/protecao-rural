# DECISIONS — Registo de decisões da Protecção Rural

Uma entrada por decisão. **Estado:** Decidida · Proposta · Aberta · Substituída. Quando uma decisão muda, não se apaga: marca-se como «Substituída por D-xxx» e acrescenta-se a nova. Fontes: documentos 00 (v0.2, 19/11), 01, 02, 09 e 10, o workshop de 14/11 e o canvas de design.

---

## Produto

### D-001 · Piloto: seca, massango, Cunene (Ombadja e Cuanhama)

- **Estado:** Decidida (piloto), com regra de saída.
- **Contexto:** é a combinação com maior impacto social e com a maior rede de estações do INAMET (doc. 00, §1–3). O ranking ponderado dá 3,67 ao Cunene contra 3,42 à Huíla: uma diferença pequena.
- **Decisão:** manter o Cunene se houver série diária ≥ 15 anos (ou CHIRPS + segunda fonte com comparação aceitável) **e** se o índice pagar em ≥ 4 das 5 secas documentadas (2012/13, 2015/16, 2018/19, 2020/21, 2023/24). Caso contrário, a alternativa é a Huíla (Quipungo/Matala).
- **Impacto na UI:** a região nunca fica fixa no código; a Huíla aparece como «Alternativa» no catálogo de G3.

### D-002 · Cores base extraídas dos slides oficiais do hackathon

- **Estado:** Decidida, com validação pendente.
- **Contexto:** não há manual de marca da NOSSA acessível; o site do hackathon não expõe cores.
- **Decisão:** usar `#003573`, `#00C800`, `#DBE7F6`, `#F3F8FB`, `#E3FAE5` e `#1F3047`, amostrados dos slides da reunião de abertura. As restantes cores são derivadas para contraste AA.
- **Consequência:** confirmar com a NOSSA antes da entrega final. O verde `#00C800` nunca é usado como texto sobre branco (2,3:1).

### D-003 · Tipografia: Plus Jakarta Sans + Inter

- **Estado:** Decidida.
- **Razão:** a geometria é próxima dos slides oficiais, as fontes são gratuitas (Google Fonts, licença OFL) e o Inter tem algarismos tabulares para valores em Kz e mm.

### D-004 · Plataforma parametrizável (cultura, região, direcção do risco)

- **Estado:** Decidida a 19/11. Substitui o âmbito «uma região, uma cultura, um risco» da v0.1/v0.2.
- **Contexto:** os mentores desencorajaram limitar a plataforma a uma região (doc. 00, actualização v0.2). A organização confirmou que cada apólice cobre uma cultura, uma região e uma campanha.
- **Decisão:** cultura, região e direcção do risco passam a parâmetros do produto, versionados em G3. Cada apólice continua a ter um só produto e uma só versão (RN-23).
- **Impacto na UI:**
  - G3 passa a catálogo;
  - há um selector de produto em G2, G4, G5, G6 e G9;
  - C2 lista as culturas com produto publicado;
  - C3 mostra o `ProductChip`;
  - a landing mostra os produtos vindos da API.

### D-005 · Direcção do risco como parâmetro; o excesso de chuva é o produto B

- **Estado:** Decidida.
- **Contexto:** a cultura define o risco: a que morre de seca pode não ser a que morre de excesso de água (doc. 00 v0.2, §2).
- **Decisão:** `riskDirection ∈ {DEFICIT, EXCESS}`. A fórmula inverte-se: no EXCESS, E > T e `pct = (R − T) / (E − T)`. O excesso de chuva é configurado como produto B e só aparece activo quando a API o publicar.
- **Impacto na UI:** todos os textos, tabelas e gráficos usam helpers por direcção (SPEC §3.3). Nenhum componente escreve «menos de» directamente.

### D-006 · Janela única de 1/12 a 31/3 (produto v0.2 da seca)

- **Estado:** Decidida. Substitui as 3 fases (estabelecimento, vegetativa e floração) da v0.1.
- **Razão:** o backtest comparou os dois desenhos e escolheu a janela única (doc. 09, §4).
- **Valores provisórios:** T 310 mm, E 185 mm, taxa de 12,9%, 8 em 44 anos (18%).

### D-007 · Início dinâmico e falha de sementeira retirados

- **Estado:** Decidida (v0.2). Ficam no plano de evolução.

### D-008 · Prémio partilhado (patrocinador 60%) e distribuição por cooperativas

- **Estado:** Decidida para o piloto. A percentagem é configurável.
- **Contexto:** a pobreza no Cunene é de 62%; a disposição a pagar mediana (de outras províncias) é de 26 100 Kz/ano (doc. 00, §7).
- **Impacto na UI:** a simulação mostra sempre a parte do agricultor, a do patrocinador e o total. A adesão em lote por cooperativa é desejável (P2).

### D-009 · Período de subscrição fechado antes da época

- **Estado:** Decidida. O período vai de 15/09 a 31/10, para evitar anti-selecção.
- **Impacto na UI:** o estado «janela fechada» explica porquê («para ser justo com todos») e dá a data da próxima abertura.

---

## Dados

### D-010 · Fontes: CHIRPS como principal por ponto; INAMET como referência nacional; ERA5-Land como confirmação

- **Estado:** Decidida, com pontos em aberto.
- **Novo depois de 14/11:**
  - o INAMET tem estações com chuva diária de 1990 a 2025, os indicadores P10, P30, SPI e CDD, uma tabela de início e fim da época por região e a plataforma agroclima.inamet.gov.ao;
  - o GGPEN fornece áreas agrícolas, uso do solo e vegetação.
  - O acesso a estes dados é por sites abertos: Copernicus Data Space para as imagens Sentinel e Copernicus CDS para o ERA5-Land. O Observa+ ainda está por confirmar.
- **Aberto:** CHIRPS v2 ou v3? O INAMET usa o v2, mas o v2 termina depois de Dezembro de 2026. A UI mostra a versão devolvida pela API e nunca a fixa.
- **Impacto na UI:** G7 lista as fontes com o estado de cada uma. Os indicadores do INAMET aparecem como contexto em G5 e O2 e não accionam pagamentos.

### D-011 · Conflito entre fontes → sem pagamento automático

- **Estado:** Decidida (RN-36).
- **Regra:** há conflito quando uma fonte activa e a outra não, ou quando a diferença passa 25 pontos percentuais. Nesse caso o sinistro vai para o Operador, que escolhe entre as evidências e não pode alterar valores (RN-82).

### D-012 · Risco de base mostrado nos quatro quadrantes

- **Estado:** Decidida a 19/11.
- **Contexto:** o relevo pode fazer a água escorrer e afastar a chuva medida da perda real; os quatro quadrantes são possíveis (doc. 02, §11).
- **Impacto na UI:** a matriz aparece em G5, O2 e na landing; o texto `basisRisk` menciona o relevo; cada reclamação é classificada num quadrante e alimenta a recalibração (RN-84).

### D-013 · Dados simulados sempre marcados

- **Estado:** Decidida (RN-37). Inclui a faixa SIMULADO no modo demonstração e «Dados de demonstração» em números fictícios.

---

## Interface

### D-014 · Três canais para o cliente: app, web responsiva e USSD/SMS

- **Estado:** Decidida.
- **Razão:** a maioria dos agricultores do Cunene não tem smartphone. A web é também o plano B da demonstração se a app falhar.

### D-015 · Landing page pública com escudo 3D em CSS

- **Estado:** Substituída em parte por D-020 (hero e acção principal). Decidida a 19/11.
- **Contexto:** não havia landing page. As referências estruturais são beeznoo.ao (mockups de produto em vez de fotografias, passos, confiança, perguntas, WhatsApp) e lumenao.tech (secções numeradas, faixa de texto em movimento, estilo editorial).
- **Decisão:** o escudo é feito com CSS 3D e SVG (camadas em `translateZ`), **sem WebGL/Three.js**. Assim fica leve, sem dependências, funciona em telemóveis fracos e respeita `prefers-reduced-motion`.
- **Consequência:** se cair abaixo de 60 fps em Android de gama baixa, reduzir as camadas de 14 para 8.
- **Aviso obrigatório:** o rodapé diz que é um protótipo do hackathon e não um site oficial da NOSSA.

### D-016 · Indicador ≠ decisão

- **Estado:** Decidida.
- **Regra:** durante a época, a UI mostra só o acumulado e o limite. «Vai receber» aparece apenas depois da avaliação da janela pela API.

### D-017 · Valores do produto nunca escritos na UI

- **Estado:** Decidida. Tudo vem de `/products/active`, `/quotes` e `/policies`. A pré-visualização do simulador usa a mesma fórmula que a API, mas o valor mostrado como resultado é sempre o da API.

### D-018 · Desenvolvimento directo em código, sem Figma

- **Estado:** Decidida (doc. 09, §0). O canvas do Claude Design é a referência visual; a fonte da verdade é o código e este SPEC.

### D-019 · Taxa acima do máximo vai para revisão, em vez de ser limitada

- **Estado:** Proposta.
- **Razão:** limitar a taxa a 20% esconde prejuízo numa zona mais seca (a lição da Viva Seguros, com rácio de ~192%, a verificar).
- **Impacto na UI:** em G3, a validação mostra a mensagem e bloqueia a publicação.

---


### D-020 · Landing: fotografia no hero, app em vez do login web, identidade NOSSA

- **Estado:** Decidida a 19/11 (pedido da equipa). Substitui em parte D-015.
- **Decisão:** o hero usa uma fotografia (gerada por IA) com véu azul, sem escudo 3D. A acção principal são os botões Google Play e App Store ("Em breve" até a app estar publicada) e "Ou simule primeiro"; a landing não leva ao login web do cliente (que continua em `/cliente/entrar`). A faixa em movimento mostra o logótipo da NOSSA e emblemas próprios das instituições do hackathon e das fontes de dados (não os logótipos oficiais). Ícone do site = símbolo da NOSSA.
- **Impacto na UI:** detalhe em `docs/decisoes.md`, decisões 109 e 111–113. Na app: abertura animada, introdução, Início simples e perfil (decisão 114).

## Em aberto

| #   | Questão                                                                                                          | Dono               | Prazo            |
| --- | ---------------------------------------------------------------------------------------------------------------- | ------------------ | ---------------- |
| A-1 | Cunene ou Huíla, conforme a regra de D-001 (notas do workshop, DOC-01)                                           | Carlos / Joisson   | Antes de 21/11   |
| A-2 | CHIRPS v2 ou v3                                                                                                  | Paulo              | Antes de 21/11   |
| A-3 | Observa+: acesso, formato e licença                                                                              | Paulo              | 22–26/11         |
| A-4 | Cultura e zona do produto B (excesso de chuva) e os seus T e E                                                   | Joisson            | Hackathon        |
| A-5 | Limites de capital e fórmula de prémio da NOSSA                                                                  | Equipa com a NOSSA | Hackathon (H+18) |
| A-6 | Cores oficiais da NOSSA (D-002)                                                                                  | Victor             | 22–26/11         |
| A-7 | Verificar os números citados na landing e nos slides (73,9%, 5%, rácio de ~192%, FEWS NET, IPC) — REV-07, DOC-13 | Carlos             | Antes do pitch   |
| A-8 | Código pré-existente aceite pela organização? (tag `pre-hackathon`)                                              | Joisson            | Antes de 27/11   |
