# Contexto (conversa de design no Claude web, 10–13/11/2026)

Resumo do que ficou decidido na conversa "Ideia de projeto de grupo" com o Claude web. Serve para não reler a conversa.

## Equipa
Joisson (líder, web Gestor/Operador, dados) · **Victor (mobile Expo, web do cliente, USSD)** · Paulo (backend NestJS, dados) · Carlos (pitch, documentação).

## Produto
Seguro paramétrico de seca para massango, Ombadja e Cuanhama (Cunene). Indicador: chuva 1/12–31/3 no píxel CHIRPS, confirmada por ERA5-Land/INAMET. T = 310 mm, E = 185 mm, linear. Prémio 12,9% do capital; patrocinador paga 60%. Capital 50 000 ou 100 000 Kz. Pagamento por Unitel Money (simulado). Detalhe completo na skill (`docs/skills/protecao-rural-design.md`).

## Regulamento: o que desclassifica
- Protótipo só visual ou sem processo de ponta a ponta.
- Sem fonte de dados externa e verificável.
- Prémio ou indemnização sem cálculo explicável.
- Sem registos de auditoria.
- **Credenciais expostas ou componentes sem licença clara.**

## Pesos da avaliação
Processo completo 20% · valor para o cliente 20% · dados e risco de base 15% · produto/preço 15% · segurança e auditoria 10% · facilidade de utilização 5%.

## 10 demonstrações (as do cliente a negrito)
**1 registar cliente e localização (C1, C2)** · **2 simular (C3)** · **3 aceitar e pagar (C4)** · **4 emitir e consultar apólice (C5)** · 5 dado climático · 6 sem/com activação · 7 cálculo · **8 pagar e notificar (G6, C7, USSD)** · 9 evidência no painel · 10 falha de dados ou duplicado.

## Design
Canvas "Protecção Rural — Design da plataforma" (https://claude.ai/artifact/8hdj67KFNkCcKuv2kA2oWE): 27 ecrãs. Os do cliente foram copiados para `design/screens/` (C1–C8, C-Estados, C-Web-Desktop, USSD-Simulador). Cores tiradas dos slides do hackathon (confirmar com o manual da NOSSA).

## Pontos em aberto da conversa (não bloqueiam o front)
- INAMET é "fonte nacional prioritária" no regulamento; o produto usa CHIRPS como principal: mostrar sempre a fonte de cada valor.
- Workshop GGPEN/INAMET a 14/11, 10:00.
- Formato e prazo de entrega ainda por comunicar pela organização.
