# 05 · Testes e qualidade

Testes do front. Os testes do motor, da API, do risco de base e as 10 demonstrações de ponta a ponta estão no doc 06 do backend.

## 1. Como correr

| Comando | O quê |
|---|---|
| `npm test` | Vitest: gateway, cálculo dos escalões, textos por direcção, protecção de rotas, USSD, PDF, contorno da lavra |
| `npm run test:contract` | Contrato do gateway contra a API publicada. Sem credenciais corre só a parte pública; com `CONTRACT_*` corre também Gestor, Operador e agricultor |
| `npm run typecheck` · `npm run lint` | TypeScript e ESLint da web |
| `cd mobile && npm run typecheck && npm run lint` | TypeScript e ESLint da app |
| `npx next build` | Build de produção da web |

## 2. Resultados de 20/12/2026

| Verificação | Resultado |
|---|---|
| Vitest (web e código partilhado com a app) | **28 ficheiros, 161 testes passam**, 1 ficheiro ignorado (o contrato, que só corre com `test:contract`) |
| Contrato com a API de produção (sem credenciais) | 1 teste público passa (código por SMS e verificador de recibos); 17 precisam de credenciais |
| Rotas do gateway contra o `/docs-json` de produção | As 67 chamadas existem (80 rotas publicadas) |
| TypeScript web · app | 0 erros · 0 erros |
| ESLint web · app | 0 erros (4 avisos de comentários `eslint-disable` sem uso) · 0 erros (2 avisos) |
| Build Next.js | Compila |
| App iOS (Release) | Compila e instala no iPhone 13 Pro Max e no iPad |
| Segredos no repositório | Nenhum: só `.env.example`, `mobile/.env.example` e `.env.development` sem valores |
| Séries do INAMET no bundle | Só os resumos tratados por estação, no G2 (decisão 199); séries brutas, nenhuma |

## 3. O que está coberto

| Área | Ficheiros | Testes |
|---|---|---|
| Backend fictício do agricultor (adesão, duplicados, OTP, relógio) | `src/mocks/cliente/backend.test.ts` | 29 |
| Dados da demonstração (épocas com e sem activação) | `src/mocks/data-v3.test.ts` | 16 |
| Curva de pagamento por direcção | `src/components/domain/payout-curve.test.tsx` | 16 |
| Segurança do backend fictício (IDOR, tentativas, `toAscii`) | `src/mocks/cliente/security.test.ts` | 10 |
| Protecção de rotas por perfil | `src/lib/route-guard.test.ts` | 9 |
| USSD (menus e sessão) | `src/mocks/cliente/ussd.test.ts`, `ussd-model.test.ts` | 12 |
| Escalões em % da normal e severidade | `payout-steps.test.ts`, `severity.test.ts` | 12 |
| Gateway: explicação, novidades, recibos, USSD, PDF, tarefas, contorno, previsão, estações, risco de base, produtos vendáveis, período de adesão | `src/lib/api/gateway/*.test.ts` | 33 |
| Certificado PDF, contorno da lavra, tokens, redireccionamentos, datas, detalhe do sinistro | restantes | 18 |

## 4. Risco de base e falhas, do lado do front

O front não decide pagamentos. O que testa e mostra:

- **Risco de base explicado e aceite.** O agricultor marca, antes de pagar, «Sei que o seguro paga pela chuva da estação da zona, não pelo que acontece na minha lavra.» O front envia `acceptBasisRisk` com o valor marcado (RN-20).
- **Cobertura.** Fora dos 20 km de uma estação o mapa não deixa contratar (RN-02); a lavra desenhada acima de 5 ha mostra aviso (RN-06).
- **Risco de base medido (decisão 197).** O G5 mostra os quatro quadrantes por par de estações e cultura (Cela EEAC × Cela Bambuca, Quiminha × Zango), com as épocas em que as duas não coincidem; o detalhe do sinistro diz o que a vizinha teria decidido. Quando a estação de referência não paga e a vizinha pagaria, o caso vai ao O1 como «Risco de base» e o O2 exige uma resposta escrita ao agricultor (RN-83), sem mudar o valor (RN-82).
- **Três cenários no G9.** 2016/17 activa e paga; 1999/00 não activa; 2013/14 não activa na Cela EEAC, mas a Cela Bambuca, a 18,5 km, pagaria 25%: abre um caso de risco de base. Testado de ponta a ponta na API local a 20/12.
- **Falhas de dados.** O G9 simula falhas; com uma falha ligada, a avaliação não paga sozinha e o caso vai ao O1 e ao O2 (conflito de fontes, dados insuficientes ou fonte indisponível).
- **Cultura que não se vende numa estação (decisão 196).** Quando a API recusa a cotação por a taxa passar do máximo (R18), o ecrã de simulação explica que ainda não há seguro dessa cultura naquela zona e oferece «Mudar a lavra», em vez de ficar à espera. Desde a decisão 198 a API avisa antes, por produto (`sellable`), e o ecrã nem pede a cotação.
- **Duplicados.** O backend fictício e o gateway testam a recusa de uma segunda adesão e de um segundo pagamento.
- **API em baixo.** Os ecrãs mostram um estado de erro com a mensagem da API, sem dados inventados.

## 5. Antes de cada publicação

1. `npm run typecheck && npm run lint && npm test`
2. `cd mobile && npm run typecheck`
3. `npx next build`
4. Ver as páginas alteradas no browser (web e 390 px).
5. Linha nova em `docs/decisoes.md`.
