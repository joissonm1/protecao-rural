# Auditoria: front (web e app) contra os documentos do backend

Data: 07/12/2026. Fontes lidas: `../protecao-rural-backend/docs/02-regras-de-negocio-e-calculos.md`, `TAREFAS-e-rotas.md`, `caderno-oficial-hackathon-nossa-seguros.md`, `11-arquitetura-tecnica-backend-e-dados.md` (RN-95, RN-96) e `AGENTS.md`; rotas reais lidas do Swagger do backend (`/docs-json`, 60 rotas); uso das rotas lido no gateway (`src/lib/api/gateway/`).

**Legenda:** Verificado = vi a funcionar contra o backend real (browser, iPhone ou chamada ao gateway). Ligado = o ecrã chama a rota certa, mas não fiz o percurso completo. Parcial = falta uma parte. Em falta = não existe no front.

## 1. As 10 demonstrações obrigatórias (caderno §2)

| # | Demonstração | Estado | Notas |
|---|---|---|---|
| 1 | Registar cliente fictício e localização | Verificado | Registo, código e lavra no iPhone e na web. Área e cultura do GGPEN no G4. |
| 2 | Simular cobertura, prémio e indemnização | Parcial | Prémio, partes, níveis de severidade e «8 em 44 anos» vêm da API. A frase simples e o «ver cálculo» são escritos pelo front, não vêm de `/policies/{id}/explanation` (P0 no doc). |
| 3 | Aceitar condições e pagar o prémio | Ligado | Rotas `/quotes/{id}/accept` e `/premium-payment`. |
| 4 | Emitir e consultar a apólice digital | Parcial | Consulta: verificado. PDF: gerado no front (web e app), não o PDF oficial do backend (`/policies/{id}/pdf`, pdfmake). |
| 5 | Receber ou simular um dado climático | Ligado | G7 (fontes, hierarquia, recolha), G9 (repetição). `/admin/observations/combined` não é usada. |
| 6 | Cenário sem e com activação | Verificado | Repetição 2010/11 e 2018/19 no G9; sinistro SN com 91 760 Kz; quadrantes no G5. |
| 7 | Calcular automaticamente a indemnização | Verificado | G5 com regra, fontes, δ, hash e recibo. |
| 8 | Pagar e notificar o cliente | Verificado | G6 com os pagamentos reais; C7 na app; SMS no cartão «SMS enviados» do G9; USSD pelo backend. |
| 9 | Evento, regra e evidência no painel | Parcial | G2, G5 e G10 com dados reais. O gráfico de chuva do G2 fica vazio (o gateway não lhe passa leituras). |
| 10 | Falha de dados ou evento duplicado | Ligado | G9 (falhas, «duplicado rejeitado»), O1/O2, segunda opinião, G8 com cadeia de hash verificada. Falta ensaiar a decisão do Operador do princípio ao fim. |

## 2. Diferenciais do backend (inovações)

| Regra | O que é | Estado no front |
|---|---|---|
| RN-95 Pagamento antecipado garantido | Adiantamento a meio da época quando o pagamento já é certo | Ligado: o C7 mostra a fase e o já pago; G5 mostra a fase. |
| RN-96 Recibo verificável | Qualquer pessoa confirma o cálculo (`POST /public/verify-receipt`) | **Feito (decisão 123)**: página pública `/verificar`, botões no G5 e no C7 web. Falta na app Expo. |
| RN-85 Segunda opinião | Sinaliza, nunca decide | Ligado (O1, O2, G5). |
| RN-86/87 Produto configurável e produto B | 8 parâmetros, direcção, produto B por configuração | Parcial: o G3 cria versões; criar um produto novo (`POST /admin/products`) não está ligado. O produto B já existe no seed do backend. `AMBOS` só tem textos de reserva. |
| RN-89 Duas camadas | `summary` + `calculation` da API | Parcial: o portal usa as do sinistro; o cliente usa textos próprios. |

## 3. Rotas do backend que o front não usa

| Rota | Para quê | Prioridade sugerida |
|---|---|---|
| `GET /policies/{id}/explanation` | Duas camadas no C3, C5 e C7 (RN-89, BE-20 P0) | P0 |
| `GET /policies/{id}/pdf` | PDF oficial da apólice | P1 |
| `GET /admin/observations/combined` | Série da fonte combinada (G7, gráfico do G2) | P1 |
| `POST /admin/products` | Criar produto novo no G3 | P1 |
| `POST /policies/cooperative-enroll` | Adesão por cooperativa (RN-25) | P2 |
| `GET /farms/{id}` | Detalhe da lavra (hoje lê-se a lista) | P2 |

## 4. Outras diferenças e riscos

1. **Área segura na app (iPhone):** Entrar, Código, Lavra, USSD e Demo não usam as margens seguras (Dynamic Island e barra de gestos). Testado pela equipa no iPhone 13 Pro Max.
2. **Contrato sem tipos gerados (regra 5):** o OpenAPI do backend não descreve as respostas, por isso o gateway traduz à mão. Uma mudança de campo no backend só se nota quando o ecrã parte. Pedir ao backend `@ApiResponse` com DTOs, ou manter testes de contrato no gateway.
3. **Fonte de decisão e de confirmação** estão fixas no gateway (`FONTE_COMBINADA_NACIONAL`, `ERA5_LAND`); deviam vir do produto ou do sinistro.
4. **Avisos lidos** guardam-se só em memória (o backend não tem rota para marcar como lido).
5. **Código morto:** o gateway tenta `/demo/sms-inbox`, que não existe.
6. **SMS do cliente:** o documento diz que `/demo/sms-outbox` é para G e C; o backend responde 403 ao cliente. Sem impacto no código de acesso (o cliente ainda não tem sessão), mas a caixa de SMS do USSD do cliente não a pode usar.
7. **Decisão A9 em aberto:** o plano da equipa congela a app Expo e aposta numa PWA; na prática a app Expo foi ligada ao backend e instalada no iPhone. Convém a equipa decidir qual mostra na demonstração (D-029).
8. **Relógio:** a demonstração depende do relógio simulado (REV-13). «Repor» no G9 volta à data real e fecha a subscrição; o guião da demo tem de fixar a data logo a seguir.

## 5. Ordem recomendada

1. ~~Página `/verificar` (RN-96)~~: feita (decisão 123).
2. Duas camadas da API no cliente (`/policies/{id}/explanation`) e PDF oficial.
3. Área segura na app.
4. Ensaio completo das 10 demonstrações, duas vezes, com o relógio fixado (como pede a secção 9 do TAREFAS).
5. Gráfico de chuva do G2 com a série combinada; criar produto no G3; `AMBOS`.
6. Limpezas: `/demo/sms-inbox`, fontes fixas, avisos lidos.

Fora do âmbito desta auditoria: os 12 entregáveis documentais do caderno (docs 00–08, inventário, testes de risco de base, plano de evolução) e o motor de cálculo do backend, que não revi.
