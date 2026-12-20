# Documentação do front-end · Protecção Rural

Front-end do seguro agrícola paramétrico Protecção Rural (Hackathon NOSSA Seguros · ITEL 2026): web Next.js (landing, área do agricultor, portal do Gestor e do Operador, USSD, `/verificar`) e app Expo para iPhone e iPad.

**Cada repositório documenta a sua parte.** Este documenta só o front. As regras de negócio, o motor de cálculo, os dados, a base de dados e a infra-estrutura da API estão no repositório do backend, [`protecao-rural-backend`](https://github.com/pgaspar0/protecao-rural-backend) (pasta `docs/`, documentos 01 a 12). Quando os dois discordam numa regra, manda o backend (D-021).

Actualizado a 20/12/2026.

## Documentos

| # | Documento | Para quem | O que responde |
|---|---|---|---|
| — | [`../README.md`](../README.md) | Todos | O que é, como se instala, como se usa por perfil |
| 01 | [Arquitectura](01-arquitectura.md) | Programadores | Como estão organizadas a web e a app e como falam com a API |
| 02 | [Ecrãs e rotas](02-ecras-e-rotas.md) | Equipa, júri, QA | Que ecrã existe, onde, para que perfil e com que rota da API |
| 03 | [Camada de dados](03-camada-de-dados.md) | Programadores | Gateway, hooks, tipos, mocks, como acrescentar uma rota |
| 04 | [Convenções](04-convencoes.md) | Quem escreve código ou texto | Regras de código, texto, dinheiro, datas e acessibilidade |
| 05 | [Testes e qualidade](05-testes.md) | Júri, QA | O que é testado, como correr e os resultados de 20/12 |
| 06 | [Custos e serviços](06-custos.md) | NOSSA, gestão | Quanto custa hoje, num piloto e em produção |
| 07 | [Continuidade e operação](07-continuidade.md) | Quem opera o sistema | Publicação, reversão, falhas e plano de contingência da demo |
| 08 | [Plano de evolução](08-evolucao.md) | NOSSA, gestão | O que falta para passar de protótipo a produção |
| — | [Licenças](licencas.md) · [`mobile/LICENCAS.md`](../mobile/LICENCAS.md) | Júri, jurídico | Licença de cada dependência da web e da app |
| — | [Design system](design-system.md) | Design, programadores | Cores, tipografia, componentes |
| — | [SPEC](SPEC.md) | Equipa | Especificação da interface (v0.4) |
| — | [DECISIONS](DECISIONS.md) · [decisoes](decisoes.md) | Equipa | Decisões de produto (D-001 a D-030) e de implementação (1 a 202) |
| — | [Arquivo](arquivo/README.md) | Histórico | Documentos de fases anteriores, já não actuais |

## Os 12 entregáveis do caderno oficial

| Entregável | Front (este repositório) | Backend |
|---|---|---|
| Aplicação funcional | https://protecao-rural-lilac.vercel.app e app iOS (ver [07](07-continuidade.md)) | API em https://api.13.140.175.150.sslip.io (Swagger em `/docs`) |
| Código-fonte e histórico | Este repositório (Git, decisões em `decisoes.md`) | `protecao-rural-backend` |
| Instruções de instalação e execução | [`../README.md`](../README.md#instalação-e-execução), [`mobile/README.md`](../mobile/README.md) | README do backend |
| Arquitectura, modelo de dados e interfaces | [01](01-arquitectura.md), [02](02-ecras-e-rotas.md), [03](03-camada-de-dados.md) | Docs 03 e 11 do backend, Swagger |
| Regras (simulação, subscrição, prémio, indemnização) | Como a UI as mostra: [02](02-ecras-e-rotas.md) e README («Como o cálculo é feito») | Docs 01 (definição do produto) e 02 do backend, `shared/engine`; estudo de região, cultura e risco no doc 00 |
| Inventário de fontes | Fontes que a UI mostra: README («Fontes de dados») | Doc 07 do backend |
| Comparação fonte principal e confirmação | Ecrã G7 (Fontes) e O2 | Doc 04 do backend |
| Resultados de testes | [05](05-testes.md) | Doc 06 do backend |
| Plano de continuidade | [07](07-continuidade.md) | Doc 05 do backend |
| Componentes, licenças e custos | [licencas.md](licencas.md), [06](06-custos.md) | Docs 07 e 13 do backend (o 13 entra no master com o ramo `feat/estacoes-cunene-custos`) |
| Plano de evolução | [08](08-evolucao.md) | Doc 08 do backend |
| Apresentação, demo ao vivo e vídeo | Fora do código, com o responsável do pitch | Idem |
