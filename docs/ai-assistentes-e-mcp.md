# Assistentes de IA, solicitação de apólices e MCP

Este documento descreve as funcionalidades de IA adicionadas ao frontend da Nossa Proteção Rural, os pontos de integração e a configuração necessária.

> **Actualização (decisão 179, 20/12/2026):** o pedido de apólice pelo chat, a consulta de BI/NIF no AngoFind, o envio de SMS pela TelcoSMS e o servidor MCP (`/mcp`) **foram retirados**. A rota `/mcp` estava pública e sem sessão: qualquer pessoa podia consultar dados reais de identificação e enviar SMS pagos. O assistente do cliente passa a só informar, como na app; o do Gestor e do Operador confirma a sessão no backend (`GET /me`, papel `MANAGER` ou `OPERATOR`). As secções 4 e 5 abaixo ficam só como histórico.

## 1. Visão geral

O frontend disponibiliza três superfícies de integração:

- **NossaAI do gestor**: assistente interno para consulta operacional de dados da seguradora.
- **Assistente flutuante da landing page**: conversa pública para esclarecer dúvidas e iniciar uma solicitação de apólice.
- **Servidor MCP**: expõe a ferramenta de solicitação de apólice para clientes MCP compatíveis.

A lógica de solicitação é partilhada entre o Agent público e o MCP através de `executeSolicitarApolice`, evitando manter duas implementações divergentes.

## 2. NossaAI do gestor

### Endpoint

`POST /api/chat` (implementação na rota de chat do gestor, conforme configuração da aplicação).

### Componentes

- `src/harness/system.ts`: instruções do assistente interno.
- `src/harness/tools/index.ts`: composição das ferramentas disponíveis.
- `src/harness/tools/*.tool.ts`: ferramentas de consulta por domínio.
- `src/app/gestor/(portal)/chat/page.tsx`: interface de conversação.

### Ferramentas de consulta

| Tool | Responsabilidade |
|---|---|
| `consultar_painel` | Indicadores agregados do painel |
| `pesquisar_apolices` | Pesquisa de apólices |
| `consultar_sinistros` | Consulta de sinistros |
| `consultar_pagamentos` | Consulta de pagamentos |
| `consultar_fontes_dados` | Fontes de dados meteorológicos |
| `consultar_dados_agricolas` | Perfil agrícola e dados de exploração |

As ferramentas recebem o token de sessão e consultam o backend. O system prompt instrui o modelo a recorrer às ferramentas sempre que a pergunta depender de dados reais.

### Estado das execuções

A interface interpreta os tool parts do stream do AI SDK e apresenta estados de execução:

- Em execução;
- Concluída;
- Falhou, com a mensagem de erro quando disponível.

Os logs do servidor usam eventos estruturados de início, sucesso/falha, duração e metadados de entrada/saída. Não devem registar tokens nem valores pessoais completos.

## 3. Assistente público da landing page

### Interface

- Componente: `src/features/landing/landing-assistant.tsx`.
- Integração na página: `src/features/landing/landing-page.tsx`.
- Endpoint: `POST /api/agent/chat`.

O widget é flutuante, abre/fecha sem navegar para outra página, mantém o histórico da conversa no estado da interface e apresenta mensagens do visitante e do assistente em balões distintos.

A renderização de respostas utiliza o componente Markdown partilhado em `src/components/markdown.tsx`. A área de conversa utiliza os componentes `MessageScroller*` em `src/components/ui/message-scroller.tsx`, incluindo controlo para regressar às mensagens mais recentes.

O widget apresenta sugestões iniciais, indicador de carregamento e estado de erro. As superfícies do painel são opacas e usam cores com contraste adequado sobre a fotografia da landing page.

### Modelo

A rota pública utiliza Gemini 2.5 Flash e disponibiliza exclusivamente a ferramenta `solicitar_apolice`. O prompt orienta a conversa por etapas e proíbe afirmar que uma operação foi concluída sem o resultado da ferramenta.

## 4. Fluxo de solicitação de apólice

### Implementação partilhada

- `src/harness/tools/solicitar-apolice.ts`
- `src/lib/angofid.ts`
- `src/lib/telcoSMS.ts`

A ferramenta exporta:

- `solicitarApoliceInputSchema`: schema de entrada partilhado;
- `executeSolicitarApolice(input)`: lógica de negócio reutilizável;
- `solicitarApoliceTool()`: adaptador para o AI SDK, com logging.

### Etapas

1. O visitante fornece BI/NIF.
2. A ferramenta valida o formato e consulta o AngoFind.
3. Se existir registo, devolve um perfil resumido; telefone e email são mascarados.
4. O assistente pede o número de telemóvel angolano para contacto.
5. O assistente apresenta os dados relevantes e pede confirmação explícita.
6. A ferramenta só prossegue com `action: "enviar_pedido"` e `confirmed: true`.
7. É tentado o envio de SMS através da TelcoSMS.

Valores possíveis de `action`:

- `consultar`: valida o documento e consulta os dados;
- `ver_informacoes`: volta a consultar os dados;
- `enviar_pedido`: valida o telefone e, com confirmação explícita, executa a etapa final.

O telefone é normalizado para o formato nacional de nove dígitos e deve começar por 9. Os prefixos internacionais `244` e `00244` são aceites.

### Segurança e privacidade

- Não expor BI/NIF, morada, data de nascimento, filiação ou outros dados pessoais completos na resposta.
- Não considerar silêncio, contexto ou intenção genérica como confirmação.
- Não colocar chaves de API no código-fonte nem em documentação.
- Manter as credenciais apenas em variáveis de ambiente do servidor.
- Evitar incluir identificadores completos e dados pessoais nos logs.

### Limitação actual do registo

A implementação actual cria um objecto de pedido com estado `pending` e escreve os metadados no log do servidor. Não existe, nesta implementação, uma chamada a endpoint/tabela persistente de pedidos de apólice. Portanto, a mensagem de sucesso não deve ser interpretada como prova de persistência numa carteira ou sistema de gestão. Para produção, ligar esta etapa a um endpoint backend transaccional e só confirmar o registo após a resposta de sucesso desse endpoint.

O envio do SMS é uma operação separada. Uma falha no SMS não deve apagar nem alterar o estado do pedido já persistido quando a integração de persistência for implementada.

## 5. Integração MCP

### Endpoint

`/mcp` — handlers `GET` e `POST` definidos em `src/app/(api)/mcp/route.ts`.

### Tool exposta

Nome: `solicitar_apolice`.

A rota MCP regista o schema de entrada partilhado e invoca `executeSolicitarApolice`, envolvendo a chamada com logging específico do canal MCP. A resposta inclui conteúdo textual e `structuredContent`.

Sequência recomendada para clientes MCP:

1. Chamar com `action: "consultar"` e `identifier`.
2. Recolher o telefone do titular.
3. Apresentar um resumo ao utilizador e recolher consentimento explícito.
4. Chamar com `action: "enviar_pedido"`, `phoneNumber` e `confirmed: true`.

O cliente MCP deve preservar o contexto entre chamadas e nunca enviar `confirmed: true` sem autorização expressa do utilizador.

## 6. Variáveis de ambiente

Configurar no ambiente do servidor (desenvolvimento, staging e produção):

| Variável | Utilização |
|---|---|
| `GOOGLE_GENERATIVE_AI_API_KEY` | Acesso ao modelo Gemini |
| `ANGOFIND_API_KEY` | Consulta de BI/NIF no AngoFind |
| `TELCOSMS_API_KEY` | Envio de SMS pela TelcoSMS |

As variáveis `ANGOFIND_API_KEY` e `TELCOSMS_API_KEY` estão identificadas em `.env.example`. Nunca copiar valores reais para o repositório.

## 7. Componentes de interface reutilizáveis

Foram adicionados componentes de suporte à experiência de chat:

- `src/components/markdown.tsx`: renderização de Markdown;
- `src/components/ui/message-scroller.tsx`: viewport e navegação de mensagens;
- `src/components/ui/message.tsx` e `bubble.tsx`: estrutura visual das mensagens;
- `src/components/ui/input-group.tsx` e `textarea.tsx`: composição dos controlos de entrada;
- `src/components/ui/dropdown-menu.tsx` e `tooltip.tsx`: elementos auxiliares de interface.

## 8. Verificações recomendadas

Antes de disponibilizar em produção:

- Confirmar as variáveis de ambiente no servidor;
- Testar consulta AngoFind com BI/NIF válido e inválido;
- Testar telefone inválido, com e sem prefixo `+244`;
- Confirmar que a ferramenta não submete sem `confirmed: true`;
- Testar envio SMS e falha do fornecedor;
- Testar o fluxo através do widget da landing page e de um cliente MCP;
- Validar persistência do pedido no backend antes de comunicar que foi registado;
- Verificar que os logs não contêm credenciais nem dados pessoais desnecessários;
- Executar lint, TypeScript e build de produção.
