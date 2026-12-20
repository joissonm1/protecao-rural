# 08 · Plano de evolução do front

O que falta no front para passar de protótipo a piloto e depois a produção. A evolução do produto, das regras, dos dados e da API está no doc 08 do backend.

## 1. Para o piloto (uma campanha, agricultores reais)

| # | O quê | Porquê | Custo (ver [06](06-custos.md)) |
|---|---|---|---|
| 1 | App nas lojas (App Store e Google Play) | Hoje só se instala à mão e expira em 7 dias | 99/ano + 25 uma vez |
| 2 | Build Android | A app só foi compilada e testada em iPhone e iPad | EAS ou build local |
| 3 | Desenhar o contorno da lavra também no Android | Hoje só no iOS; no Android marca-se um ponto | — |
| 4 | Notificações push reais | Hoje são locais; o push precisa de conta Apple paga e do backend | — |
| 5 | Web em plano comercial, domínio próprio e mosaicos com contrato | Uso não comercial, sslip.io e política do OpenStreetMap | Vercel Pro, domínio, mosaicos |
| 6 | Contorno da lavra no portal (G4) | O contorno já é guardado no backend; o Gestor ainda só vê o ponto | — |
| 7 | Novidades também no Início da web do agricultor | Hoje só na app | — |
| 8 | Direcção `AMBOS` completa nos textos e gráficos | Produto com seca e excesso na mesma apólice | — |
| 9 | Testes de ponta a ponta no browser (Playwright) | Hoje os testes do front são unitários e do gateway | — |
| 10 | Teste de usabilidade com agricultores do Cuanza Sul e do Icolo e Bengo | Confirmar a linguagem simples e o mapa no terreno | — |

## 2. Para produção

| O quê | Porquê |
|---|---|
| Tipos gerados do OpenAPI | Quando o backend publicar esquemas de resposta, trocar `src/types` por tipos gerados (`npm run api:types`) |
| Línguas nacionais | Traduções revistas por falantes (rascunhos no arquivo) |
| Modo cooperativa ligado ao servidor | Hoje a app tem dados de demonstração (ver arquivo) |
| Monitorização de erros no front | Sem rastreio de pessoas; só erros técnicos, com aviso em `/cookies` |
| Acessibilidade auditada por terceiros | Hoje é a verificação da equipa (AA) |
| Integração com os sistemas da NOSSA | Autenticação, emissão, notificações e pagamentos reais. O front já fala com quatro portas simuladas pela API, por isso muda o backend, não os ecrãs |

## 3. O que não muda

- Os valores do produto continuam na API: um produto novo (outra cultura, região ou direcção do risco) não exige código novo no front.
- O agricultor continua a ver primeiro a frase simples e só depois «Ver cálculo».
- A previsão continua a só informar; o pagamento sai da chuva medida (RN-85).
