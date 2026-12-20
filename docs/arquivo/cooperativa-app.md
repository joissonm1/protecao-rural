# Modo cooperativa na app: o que existe e o que falta

Para: colega do front (e o backend, na parte 3) · Autor: Victor · 18/12/2026 · Decisão 143

## 1. Porquê

A NOSSA quer contacto directo com cada agricultor, mas muitos não têm smartphone. A cooperativa (doc 01 do backend: «Cooperativa / associação: adere em nome dos membros») é quem está no terreno. A ideia: **o líder da cooperativa usa a app para inscrever e acompanhar os membros; cada membro continua a ter a sua apólice individual e recebe os avisos por SMS** (RN-25). A NOSSA mantém o contacto directo (apólice e SMS em nome do agricultor), e a cooperativa faz o trabalho de balcão.

## 2. O que já está na app (demonstração)

| Onde | O quê |
|---|---|
| `mobile/src/app/(entrada)/entrar.tsx` | Escolha «Agricultor» / «Cooperativa» no topo do formulário. «Cooperativa» abre `/cooperativa`. |
| `mobile/src/app/cooperativa.tsx` | Ecrã da cooperativa: fotografia, nome e zona, faixa com totais (membros, protegidos, por pagar, receberam), botão «Inscrever membro» (por agora só mostra um aviso), lista de membros com estado (ícone + palavra) e «SMS» para quem não tem smartphone. |
| `mobile/src/lib/coop-demo.ts` | **Dados fictícios** (nomes inventados). Sem valores do produto. |
| `mobile/src/i18n/pt.ts` | Textos `coop.*` e `role.*`. Usar sempre `t()`. |

Nada disto fala com o servidor. O ecrã diz que é demonstração.

## 3. O que o backend tem e o que falta

**Tem:** `POST /api/v1/policies/cooperative-enroll` (RN-25), só para `MANAGER`.

```json
{ "cooperativeName": "COOP_OMBADJA_UNIDA", "productVersionId": "uuid opcional", "members": [{ "farmId": "uuid", "capitalKz": 50000 }] }
```

Emite uma apólice individual por membro, regista `COOPERATIVE_POLICY_ISSUED` na auditoria e recusa fora do período de subscrição ou com lavras repetidas. `User.cooperativeName` existe no esquema.

**Falta (proposta para o backend; nomes por confirmar com o Paulo):**

1. Perfil `COOPERATIVE` em `UserRole`, com login por telefone e OTP como o cliente, e entidade `Cooperative` (id, nome, município, telefone do líder).
2. `GET /cooperative/me`: nome, zona e totais (membros, protegidos, por pagar, receberam).
3. `GET /cooperative/members`: lista com nome, aldeia ou município, estado da apólice, `hasSmartphone` e, quando houver, data e valor do último pagamento.
4. `POST /cooperative/members`: regista um agricultor (nome, telefone, documento, consentimento, lavra com coordenadas). A lavra é verificada com as regras do C2 (RN-02: **coordenadas da lavra**, não do telemóvel).
5. `POST /cooperative/enroll`: a mesma lógica do `cooperative-enroll` actual, mas com a cooperativa autenticada a inscrever **só os seus membros**.
6. Guardas: a cooperativa nunca vê dados de membros de outra cooperativa; tudo na auditoria com o id da cooperativa.

Enquanto as rotas não existirem: mock com o mesmo formato (regra 5 do CLAUDE.md), nunca campos inventados no ecrã.

## 4. Ecrãs a fazer (front)

| Código | Ecrã | Notas |
|---|---|---|
| CO1 | Entrar como cooperativa | Igual ao C1, com o selector já feito. |
| CO2 | Painel da cooperativa | Já existe em demonstração (`/cooperativa`); ligar a `GET /cooperative/me` e `/members`. |
| CO3 | Inscrever membro | Formulário em passos: dados do agricultor → lavra no mapa (reutilizar `FarmMap`) → simulação (reutilizar o C3, mesma fórmula da API) → confirmar. No fim: «A apólice vai por SMS para +244 …». |
| CO4 | Ficha do membro | Estado, chuva da zona e pagamentos do membro, com «Ver mais» para o número da apólice. |

Regras para estes ecrãs:

- **Linguagem:** a mesma do cliente, sem «limiar», «indicador», «sinistro» nem «evento» (RN-89).
- **Valores:** nenhum valor do produto no código; vêm da API.
- **Estados:** sempre com ícone e palavra.
- **Identidade:** paleta «Terra» (`mobile/src/theme/colors.ts`), títulos em Fraunces, fotografias de `assets/fotos` (créditos em `CREDITOS.md`).
- **Línguas:** PT, oshikwanyama e umbundu através de `t()`. As locais estão por rever.

## 5. Critérios de aceitação

- O líder vê só os membros da sua cooperativa.
- Inscrever um membro gera uma apólice individual e um SMS no telefone **do membro**.
- Um membro sem smartphone recebe tudo por SMS e USSD (`*123#`).
- Tudo o que a cooperativa faz fica na auditoria.
- Os dados de demonstração continuam marcados como tal.
