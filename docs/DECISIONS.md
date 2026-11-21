# DECISIONS — Registo de decisões da Protecção Rural

Uma entrada por decisão. **Estado:** Decidida · Proposta · Aberta · Substituída. Quando uma decisão muda, não se apaga: marca-se como «Substituída por D-xxx» e acrescenta-se a nova. Fontes: documentos 00 (v0.2, 19/11), 01, 02, 09 e 10, o workshop de 14/11 e o canvas de design. Desde 21/11, também os documentos do repositório do backend (`../protecao-rural-backend/docs/` 03–08, 11, 12 e `AGENTS.md`), ver D-021.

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

- **Estado:** Decidida. Valores actualizados por D-027 (`SECA | EXCESSO | AMBOS`).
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

- **Estado:** Substituída por D-022 (fonte combinada nacional e CHIRPS v3).
- **Novo depois de 14/11:**
  - o INAMET tem estações com chuva diária de 1990 a 2025, os indicadores P10, P30, SPI e CDD, uma tabela de início e fim da época por região e a plataforma agroclima.inamet.gov.ao;
  - o GGPEN fornece áreas agrícolas, uso do solo e vegetação.
  - O acesso a estes dados é por sites abertos: Copernicus Data Space para as imagens Sentinel e Copernicus CDS para o ERA5-Land. O Observa+ ainda está por confirmar.
- **Aberto:** CHIRPS v2 ou v3? O INAMET usa o v2, mas o v2 termina depois de Dezembro de 2026. A UI mostra a versão devolvida pela API e nunca a fixa.
- **Impacto na UI:** G7 lista as fontes com o estado de cada uma. Os indicadores do INAMET aparecem como contexto em G5 e O2 e não accionam pagamentos.

### D-011 · Conflito entre fontes → sem pagamento automático

- **Estado:** Decidida (RN-36). A regra dos «25 pontos percentuais» foi substituída por D-023.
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

- **Estado:** Decidida. Completada por D-024: o adiantamento garantido também é uma decisão da API.
- **Regra:** durante a época, a UI mostra só o acumulado e o limite. «Vai receber» aparece apenas depois da avaliação da janela pela API.

### D-017 · Valores do produto nunca escritos na UI

- **Estado:** Decidida. Tudo vem de `/products/active`, `/quotes` e `/policies`. A pré-visualização do simulador usa a mesma fórmula que a API, mas o valor mostrado como resultado é sempre o da API.

### D-018 · Desenvolvimento directo em código, sem Figma

- **Estado:** Decidida (doc. 09, §0). O canvas do Claude Design é a referência visual; a fonte da verdade é o código e este SPEC.

### D-019 · Taxa acima do máximo vai para revisão, em vez de ser limitada

- **Estado:** Proposta, **em conflito com o backend** (ver D-028).
- **Razão:** limitar a taxa a 20% esconde prejuízo numa zona mais seca (a lição da Viva Seguros, com rácio de ~192%, a verificar).
- **Impacto na UI:** em G3, a validação mostra a mensagem e bloqueia a publicação.

---


### D-020 · Landing: fotografia no hero, app em vez do login web, identidade NOSSA

- **Estado:** Decidida a 19/11 (pedido da equipa). Substitui em parte D-015.
- **Decisão:** o hero usa uma fotografia (gerada por IA) com véu azul, sem escudo 3D. A acção principal são os botões Google Play e App Store ("Em breve" até a app estar publicada) e "Ou simule primeiro"; a landing não leva ao login web do cliente (que continua em `/cliente/entrar`). A faixa em movimento mostra o logótipo da NOSSA e emblemas próprios das instituições do hackathon e das fontes de dados (não os logótipos oficiais). Ícone do site = símbolo da NOSSA.
- **Impacto na UI:** detalhe em `docs/decisoes.md`, decisões 109 e 111–113. Na app: abertura animada, introdução, Início simples e perfil (decisão 114).

---

## Alinhamento com o backend (21/11)

### D-021 · O repositório do backend é a fonte das regras de negócio

- **Estado:** Decidida a 21/11.
- **Contexto:** o Paulo publicou `protecao-rural-backend` (NestJS + motor puro `shared/engine` + pipeline Python) com documentação mais recente: docs 03 (arquitectura), 04 (dados e calibração), 05 (continuidade), 06 (testes e risco de base), 07 (fontes e licenças), 08 (evolução), 11 (arquitectura técnica) e `AGENTS.md`.
- **Decisão:** as regras (RN-xx), fórmulas, enums e nomes de campos seguem o backend. Este repositório guarda só como a UI os mostra (SPEC) e as decisões de interface.
- **Impacto:** SPEC v0.4; CLAUDE.md actualizado; os tipos manuais em `src/types/` passam a usar os nomes do motor até haver `openapi.json` para gerar.

### D-022 · A chuva que decide é a fonte combinada nacional (INAMET + CHIRPS v3)

- **Estado:** Decidida (RN-35, doc 04 §2). Substitui D-010 e fecha A-2.
- **Decisão:** decide a estação do INAMET a ≤ 15 km com ≥ 90% de dias válidos; senão, o CHIRPS **v3** corrigido pelas estações (o v2 termina depois de Dezembro de 2026). Substituição: CHIRPS v3 final → preliminar → ERA5-Land corrigido. A confirmação (ERA5-Land, corrigido por mapeamento de quantis, e/ou IMERG) nunca é a fonte que decidiu. GGPEN Tech-Agro, Sentinel, Landsat e relevo são só evidência.
- **Impacto na UI:** landing e passos dizem «estação do INAMET e satélite»; G7 mostra a hierarquia e a fonte em uso; NDVI com a escala Tech-Agro em O2 e no perfil do campo. Séries brutas do INAMET nunca em páginas públicas (licença só para o desafio).

### D-023 · Conflito com tolerância δ calibrada

- **Estado:** Decidida (RN-36). Substitui a regra de 25 p.p. de D-011.
- **Decisão:** a confirmação é primeiro corrigida para a climatologia da fonte que decide. Só há conflito quando a confirmação cruza T além de δ (`R_conf ≥ T + δ` se a decisão activa; `R_conf ≤ T − δ` se não activa). δ é calibrado no backtest para levar ao Operador ≤ 10% das avaliações (exemplo do doc 02: δ = 25 mm).
- **Impacto na UI:** G5 e O2 mostram a diferença em mm e o δ usado (vindo da API), não em pontos percentuais.

### D-024 · Pagamento antecipado garantido (RN-95)

- **Estado:** Decidida no backend (doc 11 §2.2.3). Activo no produto A; desligado no produto B.
- **Regra:** a cada fecho de década (depois de um mínimo de décadas), se o acumulado mais o P95 histórico da chuva que falta continuar abaixo de T, a API paga já a parte garantida (`settlementPhase = ADVANCE`). No fim da janela, a liquidação final paga só o restante.
- **Impacto na UI:** continua a valer D-016: o ecrã nunca prevê. Mas «vai receber» pode aparecer a meio da época **se** a API tiver registado um adiantamento. C7 mostra o cartão «Adiantamento» (feito); G5 mostra a fase e o valor líquido; a landing menciona-o no FAQ.

### D-025 · Recibo verificável e página pública `/verificar` (RN-96)

- **Estado:** Decidida no backend; a página web está por fazer (P1).
- **Regra:** cada pagamento emite um recibo JSON com hash SHA-256 da serialização canónica. Qualquer pessoa pode refazer a conta e confirmar o hash (`POST /public/verify-receipt` ou no browser).
- **Impacto na UI:** nova página pública `/verificar` (SPEC §4.1); ligações em G5, C5/C7 e landing §05 (o texto da landing já fala do recibo).

### D-026 · Linguagem simples em duas camadas e palavras proibidas (RN-89)

- **Estado:** Decidida.
- **Regra:** cada decisão traz `summary` (frase simples) e `calculation` (fórmula, RN-xx, fontes, hash). No ecrã do cliente são proibidas «limiar», «indicador», «sinistro» e «evento» (o motor recusa-as). Usar «limite», «chuva medida», «pagamento», «seca».
- **Estado do código (21/11):** nenhum texto visível do cliente (web, app, USSD) usa estas palavras; só comentários de código.

### D-027 · Enums com os nomes do backend

- **Estado:** Decidida.
- **Decisão:** direcção `SECA | EXCESSO | AMBOS` (AMBOS = seca e excesso na mesma apólice, com dois pares T/E); curva `LINEAR | ESCALOES`; níveis `SEM_EVENTO | LEVE | MODERADA | SEVERA | MAXIMA`; apólice `PENDENTE_PAGAMENTO | ACTIVA | ENCERRADA | CANCELADA`; sinistro `APROVADO | EM_ANALISE | REJEITADO | PAGO`; perfis `CLIENT | MANAGER | OPERATOR`.
- **Feito a 21/11:** `TERMINADA` → `ENCERRADA` (+ `CANCELADA`) na web e na app; `NENHUMA` → `SEM_EVENTO`; cortes dos níveis iguais aos do motor (25% / 50%); níveis com nome na tabela do C3.
- **Feito na revisão de 21/11 (decisão 116):** textos do cliente por direcção em `src/lib/copy/direction.ts` (web, app, USSD, SMS); pré-visualização da curva para o excesso; G3 com direcção e 8 parâmetros; G5 com δ em mm, fase e recibo.
- **Por fazer ao ligar à API:** retirar `EM_ANALISE` da apólice e `SEM_PAGAMENTO`/`DUPLICADO_REJEITADO`/`DADOS_INSUFICIENTES` do sinistro (no backend são resultado, auditoria e motivo de excepção); `AMBOS` completo (dois pares T/E no G3 e nos textos do cliente).

### D-028 · Taxa: o motor limita entre o mínimo e o máximo

- **Estado:** Aberta (conflito com D-019).
- **Contexto:** o motor faz `taxa_final = clamp(taxa_pura × 1,30; 5%; 20%)`. D-019 propunha bloquear a publicação acima de 20% em vez de limitar, para não esconder prejuízo.
- **Proposta:** manter o clamp do motor no cálculo, mas G3 avisar (e pedir confirmação) quando a taxa comercial calculada passa o máximo. Decidir com o Joisson e o Paulo.

### D-029 · App Expo congelada (decisão A9 do doc 09) vs. landing com as lojas

- **Estado:** Aberta.
- **Contexto:** o doc 09 v0.3 (A9) e o doc 10 (FE-C-15) congelam a app Expo e põem uma PWA responsiva a servir o cliente. A landing (D-020) tem como acção principal os botões Google Play/App Store.
- **Opções:** (a) manter a landing com as lojas «Em breve» e a app tal como está; (b) trocar a acção principal para «Abrir no telemóvel» (PWA) e USSD. Decisão do Victor com o Joisson.

### D-030 · Conformidade legal e regras de UI do site e da app

- **Estado:** Decidida a 21/11 (pedido da equipa). Detalhe na decisão 117 de `docs/decisoes.md`.
- **Legal:** páginas de privacidade, termos, reembolso, cookies e acessibilidade; Lei n.º 22/11 (Angola) e APD; consentimento no registo; só armazenamento necessário e sem tracking; o site e a app dizem sempre que são um protótipo e não um serviço oficial da NOSSA; não se inventam dados da empresa.
- **UI:** sem gradientes, sem botões pílula, sem avaliações, métricas ou contadores falsos, sem emojis como ícones, sem travessões no texto, movimento curto e desligável, sem selo «feito com IA», favicon próprio, título concreto no topo.
- **Pendente da equipa:** contacto real da equipa para os pedidos de privacidade; validar a regra de reembolso antes da cobertura (não está escrita no doc 02, que só fixa a RN-24); confirmar com a organização a cedência de PI e o uso do logótipo.

## Em aberto

| #   | Questão                                                                                                          | Dono               | Prazo            |
| --- | ---------------------------------------------------------------------------------------------------------------- | ------------------ | ---------------- |
| A-1 | Cunene ou Huíla, conforme a regra de D-001 (notas do workshop, DOC-01)                                           | Carlos / Joisson   | Antes de 21/11   |
| A-2 | ~~CHIRPS v2 ou v3~~ Fechada: v3 (D-022)                                                                          | Paulo              | —                |
| A-3 | Observa+: acesso, formato e licença                                                                              | Paulo              | 22–26/11         |
| A-4 | Produto B: o seed do backend usa Benguela e Huíla (Matala), milho e feijão, excesso, escalões 600/700/800 mm (25/50/100%). Confirmar com o backtest | Joisson            | Hackathon        |
| A-5 | Limites de capital e fórmula de prémio da NOSSA                                                                  | Equipa com a NOSSA | Hackathon (H+18) |
| A-6 | Cores oficiais da NOSSA (D-002)                                                                                  | Victor             | 22–26/11         |
| A-7 | Verificar os números citados na landing e nos slides (73,9%, 5%, rácio de ~192%, FEWS NET, IPC) — REV-07, DOC-13 | Carlos             | Antes do pitch   |
| A-8 | Código pré-existente aceite pela organização? (tag `pre-hackathon`)                                              | Joisson            | Antes de 27/11   |
| A-9 | Taxa limitada ou bloqueada acima do máximo (D-028)                                                               | Joisson / Paulo    | 22–26/11         |
| A-10 | App Expo congelada ou landing com as lojas (D-029)                                                              | Victor / Joisson   | 22–26/11         |
| A-11 | Página `/verificar` e geração dos tipos a partir do `openapi.json` do backend                                   | Victor             | 22–26/11         |
