# SPEC — Interface da Protecção Rural (v0.4 · 21/11/2026)

Especificação da UI para implementar no repositório. Substitui a v0.3. As regras de negócio vêm do repositório do backend (`../protecao-rural-backend/docs/`: 01 e 02 v0.2, 03, 04, 06, 11 e `AGENTS.md`); este SPEC só diz como a UI as mostra. Referência visual: o canvas «Protecção Rural — Design da plataforma» (https://claude.ai/artifact/8hdj67KFNkCcKuv2kA2oWE). Decisões e justificações: `DECISIONS.md`.

**O que mudou na v0.4 (21/11, alinhamento com o backend)**

- Enums com os nomes do backend: direcção `SECA | EXCESSO | AMBOS`, curva `LINEAR | ESCALOES`, níveis `SEM_EVENTO | LEVE | MODERADA | SEVERA | MAXIMA`, apólice `ENCERRADA`/`CANCELADA` (§3.1, §3.4, D-027).
- **Pagamento antecipado garantido** (RN-95): a API pode pagar uma parte a meio da época quando já é certo que a chuva não chega ao limite. É uma decisão da API, não do ecrã (§3.3, C7, G5, D-024).
- **Recibo verificável** (RN-96): cada pagamento traz um recibo com hash; nova página pública `/verificar` (§4.1, D-025).
- **Linguagem simples em duas camadas** (RN-89): `summary` para o agricultor e «Ver cálculo» com `calculation`. Palavras proibidas no cliente: «limiar», «indicador», «sinistro», «evento» (§3.3, D-026).
- **Fonte que decide** = fonte combinada nacional (estação INAMET a ≤ 15 km com ≥ 90% de dias válidos, ou CHIRPS v3 corrigido); confirmação ERA5-Land corrigida por mapeamento de quantis; GGPEN Tech-Agro como evidência (§3.5, D-022).
- Conflito com tolerância δ calibrada (não 25 p.p.) (D-023). Níveis de severidade com nome no C3 (RN-14).
- G3 passa a ter os **8 parâmetros do INAMET**, a zona climática (R1–R7), o modelo de liquidação e o adiantamento (§6).

**O que mudou na v0.3**

- O produto passa a ser **parametrizável**: cultura, região e direcção do risco são parâmetros. A seca no Cunene é o piloto e o excesso de chuva entra como produto B (D-004, D-005).
- Os textos e gráficos invertem-se conforme a direcção do risco (§3).
- **Fontes de dados** actualizadas com o resultado do workshop de 14/11 (§3.5).
- O **risco de base** passa a mostrar os quatro quadrantes (§3.6).
- **Landing page** pública nova (§5).
- Filtros por produto em G2, G4, G5 e G6.

Legenda de prioridade: **P0** sem isto não há demonstração · **P1** exigido pelo regulamento · **P2** desejável.

---

## 1. Perfis e superfícies

| Superfície         | Rota base                        | Perfil         | Dispositivo principal             |
| ------------------ | -------------------------------- | -------------- | --------------------------------- |
| Landing page       | `/`                              | Público        | Telemóvel e desktop               |
| Portal do cliente  | `/entrar`, `/lavra`, `/simular`… | Cliente (C)    | Telemóvel (web responsiva)        |
| App do cliente     | Expo                             | Cliente (C)    | Telemóvel Android                 |
| Simulador USSD     | `/ussd`                          | Público (demo) | Desktop (demonstração)            |
| Portal do Gestor   | `/gestor/*`                      | Gestor (G)     | Desktop 1440, adapta a 1024 e 768 |
| Portal do Operador | `/operador/*`                    | Operador (O)   | Desktop                           |

---

## 2. Design system

### 2.1 Cores

| Token                                                          | HEX                                           | Uso                                                                                                  |
| -------------------------------------------------------------- | --------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `primary`                                                      | `#003573`                                     | Marca, títulos, botão principal, navegação activa                                                    |
| `primary.hover`                                                | `#002A5C`                                     | Hover/pressed                                                                                        |
| `primary.tint`                                                 | `#DBE7F6`                                     | Chips, selecção, trilho de barras                                                                    |
| `primary.deep`                                                 | `#00183A`                                     | Fundo do hero e das secções escuras da landing                                                       |
| `primary.ink`                                                  | `#00112B`                                     | Rodapé                                                                                               |
| `accent`                                                       | `#00C800`                                     | Só sobre azul (5,3:1) ou em ícones; CTA principal da landing sobre fundo escuro, com texto `#002A5C` |
| `secondary`                                                    | `#2F6B3A`                                     | Lavra, cultura, mapa                                                                                 |
| `bg` / `surface`                                               | `#F3F8FB` / `#FFFFFF`                         | Fundo e cartões                                                                                      |
| `border` / `borderStrong`                                      | `#D5DEE8` / `#7A8594`                         | Divisórias / contorno de inputs                                                                      |
| `text` / `text.muted` / `text.onDark`                          | `#1F3047` / `#5B6676` / `#C9D8EE`             | Texto                                                                                                |
| `success` · `warning` · `error` · `info`                       | `#12803C` · `#B54708` · `#B42318` · `#1D63C7` | Estados, cada um com tint (`#E3FAE5`, `#FEF3E2`, `#FDECEA`, `#E8F1FC`)                               |
| `chart.rain` · `chart.normal` · `chart.trigger` · `chart.exit` | `#2B7BD8` · `#8A97A8` · `#B54708` · `#B42318` | Gráficos                                                                                             |

Proporção: 70% neutros, 20% azul, 10% verdes e semânticas. As cores base vêm dos slides oficiais do hackathon (D-002).

### 2.2 Tipografia

_Plus Jakarta Sans_ 700–800 para display e títulos; _Inter_ 400–700 para o resto. Números com `tabular-nums`.

| Estilo                 | Desktop                              | Mobile                 |
| ---------------------- | ------------------------------------ | ---------------------- |
| Hero (landing)         | 64/1.04, −0,025em                    | 40                     |
| Display                | 44                                   | 32                     |
| H1                     | 32                                   | 26                     |
| H2 de secção (landing) | 48/1.08                              | 31                     |
| H2                     | 24                                   | 20                     |
| H3                     | 18                                   | 17                     |
| Body                   | 15                                   | 16 (mínimo no cliente) |
| Small                  | 13                                   | 14                     |
| Caption                | 12                                   | 12                     |
| Label                  | 12–13, semibold, maiúsculas, +0,06em | igual                  |
| Valor em Kz            | 28–52, 800                           | 28–36                  |

### 2.3 Forma, espaço e movimento

- Base de 4 px (4, 8, 12, 16, 24, 32, 48, 64).
- Raios: 12 nos cartões, 10 nos controlos, 20 nos cartões de produto, 999 nos chips.
- Sombra só em camadas (modal, drawer, menu, cartão do simulador).
- Grelha: 4 colunas no telemóvel (margem 16–20), 8 no tablet (24), 12 no desktop (máx. 1200–1280).
- Microinteracções de 150–250 ms ease-out.
- `prefers-reduced-motion` desliga todas as animações contínuas.

### 2.4 Componentes (`web/components/ui/`, espelhados em `mobile/`)

| Componente                                         | Notas                                                                                                                                                                                         |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`                                           | `primary`, `secondary`, `tertiary`, `danger`, `accent` (landing). Estados default/hover/focus/active/disabled/loading. Em loading mantém a largura e mostra um verbo no gerúndio («A pagar…») |
| `Field`, `Select`, `Radio`, `Checkbox`, `Textarea` | Label sempre visível; ajuda por baixo; erro com ícone + frase que diz como corrigir; `aria-invalid` e `aria-describedby`                                                                      |
| `Badge`                                            | `ok`, `warn`, `err`, `info`, `neutral`, `gray`; sempre com texto                                                                                                                              |
| `Alert`, `Toast`                                   | `info`, `ok`, `warn`, `err`                                                                                                                                                                   |
| `KpiTile`                                          | Label, valor, unidade, subtítulo, ícone                                                                                                                                                       |
| `CapitalPicker`                                    | Cartões de rádio com os capitais vindos de `product.capitalOptions`                                                                                                                           |
| `PayoutTable`                                      | «Se chover X mm → recebe Y Kz», gerada a partir de T, E, curva e direcção                                                                                                                     |
| `RainMeter`                                        | Barra com o acumulado, marcadores T e E com etiqueta escrita e o valor normal até à data; invertida para o excesso (§3.3)                                                                     |
| `RainChart`                                        | Barras acumuladas por década, linha normal tracejada, linhas T e E tracejadas com etiqueta                                                                                                    |
| `HistoryStrip`                                     | N anos em barras, as que teriam pago destacadas; texto «em X de N anos»                                                                                                                       |
| `PolicyCard`                                       | Número, estado, capital, janela, lavra, limite e direcção                                                                                                                                     |
| `StatusTracker`                                    | Apólice activa → A medir → Resultado → Pago                                                                                                                                                   |
| `EvidenceCard`                                     | Por fonte: valor, % de dias válidos, versão, hash copiável, decisão que daria                                                                                                                 |
| `ProductChip`                                      | Cultura + direcção do risco («Seca · massango»)                                                                                                                                               |
| `DemoBand`                                         | Faixa listrada âmbar com «SIMULADO»                                                                                                                                                           |
| `Shield3D`                                         | Só na landing (§5.2)                                                                                                                                                                          |
| `DataTable`                                        | Filtros, paginação; no tablet passa a lista de cartões                                                                                                                                        |
| `PortalShell`                                      | Menu lateral de 248 px, perfil, sair; recolhe para ícones a 1024 e passa a drawer a 768                                                                                                       |
| `PhoneShell`                                       | Barra superior + navegação inferior de 3 separadores (Início, Apólice, Avisos)                                                                                                                |

---

## 3. Modelo do produto na UI

### 3.1 Campos que a UI lê (de `/products/active` e `/policies/{id}`)

```ts
// Nomes do motor do backend (shared/engine/types.ts). Valores decimais chegam em string.
type RiskDirection = "SECA" | "EXCESSO" | "AMBOS"; // AMBOS = dois limites na mesma apólice
type CurveMode = "LINEAR" | "ESCALOES";
type SeverityLabel = "SEM_EVENTO" | "LEVE" | "MODERADA" | "SEVERA" | "MAXIMA";
type SettlementModel = "PARAMETRIC_AUTOMATIC" | "HYBRID_REMOTE_SENSING" | "TRADITIONAL_INDEMNITY";
interface ProductView {
  id: string;
  version: number;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  name: string; // "Seca · massango"
  inametParams: {
    // os 8 parâmetros do INAMET + zona climática
    regionName: string; // "Cunene — Ombadja e Cuanhama"
    climateZoneCode: "R1" | "R2" | "R3" | "R4" | "R5" | "R6" | "R7";
    crop: string; // "Massango"
    agriculturalCalendar: string;
    cycleDurationDays: number;
    phenologicalPhases: string[];
    climateRisk: string;
    relevantIndex: string; // "Precipitação acumulada"
    mostSensitivePhase: string;
  };
  settlementModel: SettlementModel;
  windows: {
    windowId: string; // "JANELA_UNICA"
    label: string;
    startMonthDay: string; // "12-01"
    endMonthDay: string; // "03-31"
    direction: RiskDirection;
    triggerT: string; // T ("310.0")
    exitE: string; // E ("185.0")
    excessTriggerT?: string; // só em AMBOS
    excessExitE?: string;
    curveMode: CurveMode;
    breakpoints: { rainfallMm: string; payoutPct: string; severity: SeverityLabel }[];
  }[];
  subscriptionStartMonthDay: string; // "09-15"
  subscriptionEndMonthDay: string; // "10-31"
  minCapitalKz: string;
  maxCapitalKz: string;
  loadingPct: string; // "30"
  minRatePct: string; // "5"
  maxRatePct: string; // "20"
  defaultSubsidyPct: string; // "60"
  earlyPayout: { enabled: boolean; minElapsedDekads: number }; // RN-95
}
// /quotes devolve também: pureRatePct, commercialRatePct, finalRatePct, totalPremiumKz, sponsorShareKz,
// farmerShareKz, historicalTriggerCount, historicalTotalYears (8 de 44) e severityTable[] (RN-14),
// mais a explicação em duas camadas { summary, calculation } (RN-89).
```

### 3.2 Fórmula de indemnização (igual à da API; a UI só a usa na pré-visualização)

```
R = Σ chuva diária válida (0 ≤ v ≤ 300 mm), arredondada a 1 casa (ROUND_HALF_EVEN) só no fim     (RN-32, RN-57)
SECA    (LINEAR):  pct = clamp((T − R) / (T − E), 0, 1)      com E < T
EXCESSO (LINEAR):  pct = clamp((R − T) / (E − T), 0, 1)      com E > T
ESCALOES:          pct = payoutPct do último ponto de quebra ultrapassado por R
AMBOS:             avalia o lado da seca e o do excesso com os seus T e E
indemnização = floor(capital × pct)                          (Kz inteiros, ROUND_DOWN)
taxa_comercial = taxa_pura × (1 + loadingPct) · taxa_final = clamp(taxa_comercial, minRatePct, maxRatePct)
prémio = floor(capital × taxa_final) · patrocinador = floor(prémio × subsídio) · agricultor = prémio − patrocinador
```

Nível de severidade (RN-14): o do ponto de quebra da curva; na curva linear, até 25% leve, até 50% moderada, abaixo de 100% severa, 100% máxima (cortes do motor quando o produto não os define).

Exemplo do piloto (SECA, T 310, E 185, C 100 000): R 261 → 39 200 Kz na fórmula; a API devolve 38 880 Kz com R = 261,4. **Mostra sempre o valor da API**; a pré-visualização é só indicativa.

### 3.3 Textos que dependem da direcção (`shared/copy/pt-AO.ts`)

| Chave               | SECA                                                                                                                                                                                                                            | EXCESSO                                                                                                                                                            |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `trigger.short`     | «Recebe se chover menos de {T} mm»                                                                                                                                                                                                        | «Recebe se chover mais de {T} mm»                                                                                                                                  |
| `trigger.max`       | «{E} mm ou menos: recebe tudo»                                                                                                                                                                                                            | «{E} mm ou mais: recebe tudo»                                                                                                                                      |
| `explain`           | «Este seguro protege o seu {cultura} contra a falta de chuva. Medimos a chuva na sua zona com satélite e confirmamos com outra fonte. Se de {início} a {fim} chover menos de {T} mm, recebe dinheiro. Quanto menos chover, mais recebe.»  | «Este seguro protege o seu {cultura} contra o excesso de chuva. … Se de {início} a {fim} chover mais de {T} mm, recebe dinheiro. Quanto mais chover, mais recebe.» |
| `noPay`             | «Se chover {T} mm ou mais, não há pagamento.»                                                                                                                                                                                             | «Se chover {T} mm ou menos, não há pagamento.»                                                                                                                     |
| `result.pay`        | «Choveu {R} mm, abaixo do limite de {T} mm. Vai receber {Y} Kz.»                                                                                                                                                                          | «Choveu {R} mm, acima do limite de {T} mm. Vai receber {Y} Kz.»                                                                                                    |
| `result.none`       | «Choveu {R} mm, acima do limite. Não há pagamento.»                                                                                                                                                                                       | «Choveu {R} mm, abaixo do limite. Não há pagamento.»                                                                                                               |
| `basisRisk` (igual) | «O seguro olha para a chuva da zona, não para a sua lavra. Pode chover de forma diferente na sua lavra. O relevo também conta: a água pode escorrer ou acumular. Se perder a colheita e não receber, pode reclamar e o caso é analisado.» | igual                                                                                                                                                              |
| `alert.midSeason`   | «Até hoje choveu {X} mm. O limite é {T} mm.»                                                                                                                                                                                              | igual                                                                                                                                                              |

| `advance` (RN-95)   | «Até agora choveu {X} mm. Mesmo que chova muito até ao fim, já não chega aos {T} mm. Por isso pagamos já esta parte. Se houver mais a receber, chega no fim da época.» | igual, com «já passou os {T} mm» |
| `final.afterAdvance` | «Já recebeu {A} Kz de adiantamento; este é o restante.» | igual |

**AMBOS:** junta as duas frases («Recebe se chover menos de {T_seca} mm ou mais de {T_excesso} mm») e o gráfico mostra as duas zonas.

**Duas camadas (RN-89):** a frase simples (`summary` da API, quando existir) aparece sempre; «Ver cálculo» abre o `calculation` (fórmula, regras RN-xx, fonte, hash). **Nunca** usar no ecrã do cliente as palavras «limiar», «indicador», «sinistro» ou «evento» (a API recusa-as nos `summary`; o glossário do cliente diz «limite», «chuva medida», «pagamento», «seca»).

**Gráficos:** na SECA a zona de pagamento fica **abaixo** de T, sombreada a `warning.tint`; no EXCESSO fica **acima** de T. O `RainMeter` posiciona os marcadores pela escala; a etiqueta diz sempre o sentido («abaixo disto recebe» / «acima disto recebe»).

### 3.4 Estados

Nomes do backend (doc 03 §3 e doc 11 §3). Onde o mock ainda usa outro nome, está indicado.

- **Apólice:** `PENDENTE_PAGAMENTO` → `ACTIVA` → `ENCERRADA`; `CANCELADA` se expirar antes do pagamento. (O mock do portal ainda tem `EM_ANALISE`: retirar ao ligar à API.)
- **Sinistro:** `APROVADO`, `EM_ANALISE`, `REJEITADO`, `PAGO`. «Sem pagamento» é um resultado com 0 Kz; «duplicado rejeitado» é uma entrada de auditoria (RN-51), não um estado. (O mock ainda usa `SEM_PAGAMENTO`, `DUPLICADO_REJEITADO` e `DADOS_INSUFICIENTES`.)
- **Fase da liquidação:** `ADVANCE` (adiantamento, RN-95) · `FINAL_SETTLEMENT` (fim da janela) · `MANUAL_CLAIM`.
- **Pagamento:** `PENDENTE` → `ENVIADO` → `CONFIRMADO` | `FALHADO` (máximo de 3 tentativas). Canal: `UNITEL_MONEY`, `BANK_TRANSFER`, `SIMULATED_PAY`.
- **Excepção (motivo):** `DADOS_INSUFICIENTES`, `FONTE_INDISPONIVEL`, `CONFLITO_FONTES`, `LIMITE_CARTEIRA`, `RECLAMACAO`, `SEGUNDA_OPINIAO`. **Estado:** `ABERTA`, `AGUARDANDO_DADOS`, `APROVADA`, `RECUSADA`.
- **Perfis:** `CLIENT`, `MANAGER`, `OPERATOR` (na UI: C, G, O).

### 3.5 Fontes de dados (pós-workshop de 14/11)

Hierarquia do backend (RN-35, doc 04 §2). Código da fonte (`sourceCode`) entre parênteses.

| Papel | Fonte | Na UI |
| --- | --- | --- |
| Âncora | Estações INAMET (`INAMET_STATION`), diária 1990–2025 | Referência nacional; P10, P30, SPI-3 e CDD como contexto. **Nunca** mostrar séries brutas do INAMET em sítios públicos (licença só para o desafio) |
| **Decide** | Fonte combinada nacional (`FONTE_COMBINADA_NACIONAL`): estação a ≤ 15 km com ≥ 90% de dias válidos, ou CHIRPS v3 corrigido | É «a chuva que decide». A versão do conjunto de dados vem da API (`datasetVersion`) |
| Substituição | `CHIRPS_V3_FINAL` → `CHIRPS_V3_PRELIM` → `ERA5_LAND` corrigido | G7 mostra qual está em uso; se cair na confirmação, vai para o Operador (`DADOS_INSUFICIENTES`) |
| Confirmação | ERA5-Land (Copernicus CDS) corrigido por mapeamento de quantis; IMERG | Atraso típico visível (~5 dias) |
| Evidência | GGPEN Tech-Agro (`GGPEN_TECH_AGRO`) + Sentinel/Landsat/MODIS + relevo (SRTM) | NDVI com a escala Tech-Agro (≥ 0,66 muito saudável · 0,33–0,66 moderado · < 0,33 alguma deficiência · < 0 sem actividade); só para o Operador e o perfil do campo. Nunca acciona pagamento |
| Ligação | agroclima.inamet.gov.ao | Ligação externa em G7 |
| Por confirmar | Observa+ | Badge «Acesso por confirmar» |

**Prazo de decisão (RN-34):** no fim da janela calcula-se com o CHIRPS preliminar. Fora de T ± 10% decide logo (~5 dias); dentro, espera o final (~3–4 semanas) e o cliente vê «Os dados da sua zona estão a ser confirmados».

### 3.6 Risco de base: quatro quadrantes

O documento v0.2 admite as quatro combinações. A UI usa esta matriz em G5 (por sinistro, se houver evidência de perda), em O2 (reclamação) e na landing (versão simples):

|              | Com perda                                         | Sem perda                           |
| ------------ | ------------------------------------------------- | ----------------------------------- |
| **Paga**     | Acerto                                            | Pagamento indevido (falso positivo) |
| **Não paga** | Perda sem pagamento (falso negativo) → reclamação | Acerto                              |

---

## 4. Ecrãs do cliente (web responsiva + app Expo)

Desenho primeiro a 360–390 px. No desktop, coluna central de 560 px com o resumo da apólice à direita (ver `C-Web-Desktop`).

| Código | Rota                | Pri. | Conteúdo e comportamento                                                                                                                                                                                            | API                                                                       | Estados obrigatórios                                                         |
| ------ | ------------------- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| C1     | `/entrar`           | P0   | Nome, telefone (+244), n.º de documento fictício → OTP de 6 dígitos (o código aparece na caixa de SMS simulada)                                                                                                     | `/auth/register`, `/auth/otp/*`                                           | OTP errado (tentativas restantes), expirado, reenviar após 60 s              |
| C2     | `/lavra`            | P0   | Mapa Leaflet com o pino e o polígono das regiões cobertas por **produtos publicados**; área (ha); município; **cultura** (lista das culturas com produto; as outras com «Em breve», desactivadas)                   | `/farms`, `/products/active`                                              | Fora da região («Região ainda não coberta»), área < 0,25 ha, sem localização |
| C3     | `/simular`          | P0   | `ProductChip` com a protecção disponível; `CapitalPicker`; prémio (agricultor/patrocinador/total); `PayoutTable` com o **nível de severidade com nome** em cada linha (RN-14); slider de chuva com pré-visualização; `HistoryStrip`; `explain` e `basisRisk`; validade de 7 dias | `/products/active?farm_id=`, `/quotes`                                    | Sem produto para a lavra, janela fechada, simulação expirada                 |
| C4     | `/adesao/[quoteId]` | P0   | Barra de passo 2/3; o que paga, como se mede, quando recebe, **quando não recebe**, risco de base; resumo do valor; checkbox «Li e aceito»; meio de pagamento; «Pagar X Kz e aderir»                                | `/terms/current`, `/quotes/{id}/accept`, `/policies/{id}/premium-payment` | Pagamento falhado («nada foi descontado»), pendente, duplicado               |
| C4b    | (após pagamento)    | P0   | Confirmação com o número da apólice, «Activa», janela; botões «Ver a minha apólice» e «Descarregar PDF»                                                                                                             | —                                                                         | —                                                                            |
| C5     | `/apolices/[id]`    | P0   | `PolicyCard` em azul; `RainMeter` resumido (liga a C6); `StatusTracker`; PDF                                                                                                                                        | `/policies/{id}`, `/policies/{id}/pdf`                                    | Sem ligação (dados guardados com data/hora)                                  |
| C6     | `/chuva/[policyId]` | P1   | Total desde o início da janela, desvio face ao normal, `RainChart` por década, «ainda não há decisão», fonte principal e de confirmação, última actualização                                                        | `/policies/{id}/index`                                                    | Dados atrasados, em confirmação                                              |
| C7     | `/notificacoes`     | P0   | Cartão da indemnização (valor, chuva, estados do pagamento, referência), ou do **adiantamento** (`phase = ADVANCE`, texto `advance`); na liquidação final mostra o adiantamento já pago; lista de mensagens com não lidas                                                                                                           | `/notifications`, `/policies/{id}/claims`                                 | Sem mensagens, em análise, pagamento falhado                                 |
| C8     | `/reclamacao`       | P2   | Motivo (radio), texto, prazo de resposta                                                                                                                                                                            | `/complaints`                                                             | Enviado, erro                                                                |

**App Expo:** pilha de entrada `Entrar → Otp → Lavra`; separadores **Início** (Simular → Condições → Pagamento → Apólice emitida), **Apólice** (Apólice · Chuva), **Avisos** (Notificações · Pagamentos).

**Offline (P1):** guarda a última apólice, o índice e as notificações (web: cache do service worker; app: AsyncStorage) e mostra «Sem ligação. Mostramos os dados de dd/mm às hh:mm».

### 4.1 Verificador público (`/verificar`, P1 · novo, RN-96)

Página pública, sem login. Qualquer pessoa (agricultor, cooperativa, patrocinador, júri) cola o recibo de um pagamento, ou abre a ligação do SMS/PDF, e vê:

- **Recibo autêntico?** (`hashValid`): o hash SHA-256 da serialização canónica bate certo.
- **Conta certa?** (`mathValid`): o valor refeito a partir da chuva, da curva e do capital é igual ao do recibo; mostra `recomputedIndemnityKz` e a diferença (`discrepancyKz`).
- O resumo do recibo: apólice, produto e versão, fase (adiantamento/final), fonte e versão do conjunto de dados, dias válidos/total, chuva medida, regras RN-xx aplicadas.

API: `POST /api/v1/public/verify-receipt` com o `VerificationReceipt` (doc 11 §2.2.4). Enquanto a rota não existir, mock com o mesmo formato. Estados: recibo válido (ícone + «Autêntico»), adulterado (ícone + «Este recibo foi alterado»), JSON inválido (diz como corrigir). Ligações: G5 (botão «Copiar recibo»), C5/C7 («Verificar este pagamento») e landing §05.

### USSD (`/ussd`, P1)

Telefone no ecrã com teclado, contador de 180 s e caixa de SMS ao lado. Ecrãs com ≤ 160 caracteres e **sem acentos**. Os textos usam a direcção do produto («menos de» / «mais de»). Menu: 1 Simular · 2 Aderir · 3 Minha apólice · 4 Pagamentos · 0 Sair. Chama `/ussd` e `/demo/sms-outbox`.

---

## 5. Landing page (`/`, P1 para a demonstração · nova)

> **Revisto a 21/11 (D-020 e D-030).** Onde esta secção e as decisões discordarem, mandam as decisões: hero com fotografia e véu de cor única (sem escudo nem gradientes), CTA «Simular quanto paga», lojas só como «Em breve» (sem ligação), sem faixa em movimento nem contadores animados, botões com `rounded-control`, e rodapé com as páginas legais (`/privacidade`, `/termos`, `/reembolso`, `/cookies`, `/acessibilidade`) e o aviso de cookies.

### 5.1 Secções (por esta ordem)

| #      | Âncora       | Conteúdo                                                                                                                                                                                                                                                                                                                                                            | Fundo                                               |
| ------ | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| Nav    | —            | Marca «NOSSA · Protecção Rural»; ligações Como funciona, Protecções, Simular, Confiança, Para parceiros, Perguntas; «Entrar» (portal) e «Proteger a minha lavra» (accent). No telemóvel, menu num `<details>`                                                                                                                                                       | `primary.deep`                                      |
| Hero   | `#topo`      | Badge «Piloto 2026/27 · Cunene · massango»; H1 «Quando a chuva falha, o seguro **paga sozinho.**»; lead; CTAs «Simular o meu seguro» (accent) e «Ver como funciona»; 3 vistos; `Shield3D` à direita; faixa de texto em movimento com «Sem peritagem · Paga no telemóvel · Dados independentes · Regras públicas · Duas fontes de chuva · Auditoria de cada decisão» | `primary.deep` com brilho radial azul e grelha a 7% |
| 01     | —            | O problema: título + lead; 3 números com fonte em legenda (73,9% · 5% · 4 secas)                                                                                                                                                                                                                                                                                    | `bg`                                                |
| 02     | `#como`      | 4 passos numerados (Registe a lavra · Escolha a protecção · Medimos a chuva · Recebe no telemóvel) + `StatusTracker`                                                                                                                                                                                                                                                | `surface`                                           |
| 03     | `#protecoes` | 3 cartões de produto, **gerados a partir dos produtos da API**: publicado = «Piloto activo» (cartão azul); rascunho = «Em preparação»; mais um cartão fixo «Outras culturas e regiões · Configurável»                                                                                                                                                               | `bg`                                                |
| 04     | `#simular`   | Cartão branco com `CapitalPicker`, «Você paga», slider e resultado; nota «Valores de demonstração»                                                                                                                                                                                                                                                                  | `primary.deep`                                      |
| 05     | `#confianca` | 4 blocos (Duas fontes: estação INAMET + satélite e confirmação independente · Sem pagamento às cegas · Cada decisão tem rasto: recibo que qualquer pessoa verifica em `/verificar` · Dizemos quando não paga) + `HistoryStrip` («8 de 44 épocas») + matriz simples de risco de base                                                                                                                                                                                            | `bg`                                                |
| 06     | `#parceiros` | Agricultores · Cooperativas · Patrocinadores                                                                                                                                                                                                                                                                                                                        | `surface`                                           |
| 07     | —            | Canais: texto + telefone USSD + mini-app                                                                                                                                                                                                                                                                                                                            | `bg`                                                |
| 08     | `#perguntas` | FAQ em `<details>` (6 perguntas do canvas; a do custo usa valores da API; «Quando recebo?» diz «até 10 dias depois do fim da época» (RN-72) e menciona o adiantamento quando a seca já é certa (RN-95))                                                                                                                                                                                                                                                                                           | `surface`                                           |
| CTA    | `#contacto`  | «Proteja a próxima colheita antes de {fecho da subscrição}» + WhatsApp                                                                                                                                                                                                                                                                                              | `primary.deep`                                      |
| Rodapé | —            | 4 colunas + aviso «Protótipo do Hackathon NOSSA Seguros · ITEL 2026. Não é um site oficial da NOSSA Seguros»                                                                                                                                                                                                                                                        | `primary.ink`                                       |

Números e textos com fontes externas (73,9%, 5%, 4 secas) ficam em `shared/copy/landing.ts` com a referência ao lado, para o Carlos validar (REV-07, DOC-13).

### 5.2 `Shield3D` (CSS 3D, sem WebGL)

- Contentor com `perspective: 1200px` e escudo de 300×360 (220×264 no telemóvel) com `transform-style: preserve-3d`.
- **Espessura:** 14 camadas SVG do contorno do escudo em `translateZ(−2px … −28px)`, cor `#00183A` (as 3 da frente em `#0A2E5C`).
- **Frente:** gradiente `#1D5AA8 → #003573 → #00214A`, borda clara `#8FB4E6 → #2E5E9C`, reflexo branco a 28% na parte de cima e emblema com gota `#2B7BD8` e rebento `#00C800`.
- **Animação:** `sway` 9 s (rotateY de −22° a 22°, rotateX de 4–8°), `floaty` 6 s (translateY 0 → −18 px), sombra elíptica por baixo que encolhe em sincronia e brilho radial verde a 22%.
- **Cartões de vidro** à volta (blur 14 px, branco a 8%, borda a 18%): «Chuva desde 1/12 · 142 mm · limite 310», «Pago no telemóvel · 38 880 Kz · confirmado», «Satélite ✓ · Estação ✓». Cada um flutua com uma fase diferente (`bob` 6,5–8 s).
- `role="img"` com `aria-label` descritivo. Com `prefers-reduced-motion`, fica estático.
- Orçamento: sem imagens raster; o escudo é SVG inline. Deve funcionar a 60 fps num Android de gama baixa; se não, reduzir para 8 camadas.

### 5.3 Responsivo

- ≤ 980 px: o hero e as grelhas de 2 colunas passam a 1; as de 3–4 passam a 2.
- ≤ 640 px: tudo numa coluna; margem de 20 px; secções com 72 px de espaço vertical; H1 a 40 px; H2 a 31 px; navegação no menu; o `StatusTracker` fica vertical.

### 5.4 SEO e desempenho

- `lang="pt-AO"`, título, meta description e Open Graph com o escudo.
- Fontes com `next/font`.
- LCP < 2,5 s em 3G rápido; a landing é estática, excepto o simulador, que é um componente cliente.

---

## 6. Portal do Gestor (`/gestor/*`)

Usa o `PortalShell`. O menu tem: Painel · **Produtos** · Carteira · Sinistros · Pagamentos · Fontes de dados · Auditoria · Modo demonstração. Em modo demonstração mostra a `DemoBand` no topo.

**Novo em todos os ecrãs de lista (G2, G4, G5, G6):** um selector de produto («Todos», «Seca · massango · Cunene», «Excesso · …») ao lado do título. Guarda a escolha no URL (`?product=`).

| Código | Rota                     | Pri. | Conteúdo                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ------ | ------------------------ | ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| G1     | `/gestor/entrar`         | P0   | Email e palavra-passe; erro com o aviso de bloqueio após 5 tentativas; sessão de 30 min; encaminha para o Painel (G) ou para a Fila (O)                                                                                                                                                                                                                                                                                                                                                             |
| G2     | `/gestor`                | P0   | KPIs: apólices activas, capital exposto, prémios (agricultor vs patrocinador), indemnizações. Gráfico da chuva acumulada da carteira **com a zona de pagamento conforme a direcção**. «Precisa de atenção» (casos em análise, fonte atrasada, pagamentos falhados). Pagamentos por estado. Eventos recentes com a regra RN-xx                                                                                                                                                                       |
| G3     | `/gestor/produto`        | P1   | **Catálogo** de cartões de produto (estado e versão) + «Novo produto». Formulário: **os 8 parâmetros do INAMET** (região, cultura, calendário agrícola, duração do ciclo, fases fenológicas, risco climático, índice, fase mais sensível) e a **zona climática R1–R7**; **direcção do risco (Seca ↓ / Excesso ↑ / Ambos)**; modelo de liquidação (só `PARAMETRIC_AUTOMATIC` activo no piloto); adiantamento garantido (ligado/desligado); janela, fontes, T, E (validar: E < T na seca e E > T no excesso), curva com pré-visualização, capital mín./máx., taxa (máx. 20%; acima disso vai para revisão em vez de limitar), subsídio, janela de subscrição. Versões: rascunho / em vigor / arquivada; «Publicar» com modal de confirmação; as apólices mantêm a sua versão (RN-23) |
| G4     | `/gestor/carteira`       | P0   | Filtros (texto, estado, município, **produto**); tabela; drawer de detalhe com cliente, lavra, píxel, capital, prémio, versão do produto e histórico de estados; PDF; ligação à auditoria                                                                                                                                                                                                                                                                                                           |
| G5     | `/gestor/sinistros/[id]` | P0   | Badges (decisão + regra, apólice, versão, **fase: adiantamento/final**, SIMULADO). Adiantamentos já pagos e valor líquido. **Recibo verificável** (hash + «Copiar recibo» + ligação a `/verificar`). `EvidenceCard` por fonte + concordância (a confirmação cruza T além de δ em mm, RN-36/D-023; cobertura ≥ 90%, RN-33; limite de carteira, RN-54). **Indicadores INAMET como contexto** (SPI, CDD) quando existirem. Cálculo passo a passo com a fórmula da direcção. **Quadrante de risco de base** (se houver evidência de perda). Linha temporal, incluindo «duplicado rejeitado»                                                                                     |
| G6     | `/gestor/pagamentos`     | P0   | KPIs por estado; alerta de falhados; tabela com tentativas e referência; «Tentar de novo» (mesma chave de idempotência)                                                                                                                                                                                                                                                                                                                                                                             |
| G7     | `/gestor/fontes`         | P0   | Cartões por fonte (§3.5) com o papel, a última recolha, o atraso, os dias válidos e uma nota; **versão do CHIRPS vinda da API**; comparação principal vs confirmação por época, com conflitos marcados; observações gravadas com versão, hash e validação; «Forçar recolha»; ligação ao agroclima do INAMET                                                                                                                                                                                         |
| G8     | `/gestor/auditoria`      | P0   | Filtros por entidade e datas; «Verificar cadeia de hash» com resultado; tabela com data, actor, operação, entidade, regra, hash e hash anterior                                                                                                                                                                                                                                                                                                                                                     |
| G9     | `/gestor/demo`           | P0   | Relógio (fixar, +1 década, +1 mês, ir para o fim da janela); **escolher o produto** e repetir uma época (2010/11 normal, 2018/19 seca, 2023/24 perto do limiar; mais épocas de excesso quando o produto B existir); barra de progresso por década; «Avaliar a janela agora»; injectar falha (fonte indisponível, dias em falta, valor inválido, conflito); repor o seed                                                                                                                             |

## 7. Portal do Operador (`/operador/*`)

| Código | Rota                   | Pri. | Conteúdo                                                                                                                                                                                                                                                                                                                                                                       |
| ------ | ---------------------- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| O1     | `/operador`            | P0   | Separadores por motivo com contagem (incluindo **segunda opinião**, RN-85); tabela com caso, motivo, apólice, **produto**, evidência, idade e prazo; «Analisar». O limite de carteira aparece só para leitura (decide o Gestor)                                                                                                                                                                                       |
| O2     | `/operador/casos/[id]` | P0   | Evidências lado a lado + verificação extra (vegetação/Sentinel do GGPEN, indicadores INAMET) marcada como «apoio, não acciona pagamento». **Quadrante de risco de base proposto.** Decisão: Aprovar (escolhe a fonte) / Recusar / Aguardar (prazo). Justificação obrigatória (≥ 20 caracteres, RN-81). Regras e valores só de leitura (RN-82). Confirmação «Decisão registada» |

---

## 8. As 10 demonstrações obrigatórias → ecrãs

| #   | Demonstração                                      | Ecrãs                      |
| --- | ------------------------------------------------- | -------------------------- |
| 1   | Registar cliente fictício e localização           | C1, C2                     |
| 2   | Simular cobertura, prémio e indemnização          | C3, USSD, landing §04      |
| 3   | Aceitar condições e simular o pagamento do prémio | C4, USSD                   |
| 4   | Emitir e consultar a apólice digital              | C4b, C5, G4                |
| 5   | Receber ou simular um dado climático externo      | G7, G9                     |
| 6   | Cenário sem activação e com activação             | G9 (2010/11 e 2018/19), G5 |
| 7   | Calcular automaticamente a indemnização           | G5                         |
| 8   | Simular o pagamento e notificar o cliente         | G6, C7, USSD               |
| 9   | Evento, regra aplicada e evidência no painel      | G2, G5                     |
| 10  | Falha de dados ou evento duplicado                | G9, O1, O2, G8, G5         |

---

## 9. Critérios de aceitação (por PR de ecrã)

- [ ] Nenhum valor do produto fixo no código; tudo vem da API ou de um mock tipado com o mesmo formato.
- [ ] Os textos e gráficos funcionam com `direction = 'SECA'` **e** `'EXCESSO'` (há um teste ou uma story para cada); `AMBOS` pelo menos não parte.
- [ ] Nenhum texto do cliente usa «limiar», «indicador», «sinistro» ou «evento» (RN-89).
- [ ] Todos os estados da tabela do ecrã estão implementados, incluindo o vazio, o de carregamento (skeleton) e o de erro.
- [ ] Contraste AA, foco visível, labels reais, estados com texto, `prefers-reduced-motion` respeitado.
- [ ] Funciona a 360 px (cliente e landing) e a 1024 px (portal).
- [ ] Erros mostram a `message`; no portal também a `rule`.
- [ ] Dados fictícios e simulados estão marcados.

## 10. Ordem de implementação sugerida (até 21/11 e depois)

1. `shared/tokens.ts`, Tailwind, `shared/copy/pt-AO.ts` com os helpers por direcção, componentes base (`Button`, `Field`, `Badge`, `Alert`, `PortalShell`, `PhoneShell`).
2. C1 → C5 e C7 (P0), com o `ProductChip` e os textos por direcção.
3. G2, G5, G7 e G9 (demonstrações 5–9), depois O1 e O2 (demonstração 10).
4. Landing page (§5).
5. G3 (catálogo e direcção), G4, G6, G8, C6, USSD.
6. Offline, C8 e polimento.
