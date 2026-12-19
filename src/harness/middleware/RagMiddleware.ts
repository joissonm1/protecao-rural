import type { LanguageModelV4Middleware } from '@ai-sdk/provider';

type MiddlewareParams = Parameters<NonNullable<LanguageModelV4Middleware['transformParams']>>[0]['params'];
type MiddlewarePrompt = MiddlewareParams['prompt'];

const fakeDocuments = [
    {
        id: 'doc-1',
        title: 'Política de pagamentos',
        content:
            'Os pagamentos podem ser realizados por Multicaixa Express, cartão de crédito ou transferência bancária.',
    },
    {
        id: 'doc-2',
        title: 'Política de devoluções',
        content:
            'O cliente pode solicitar a devolução de um produto até 7 dias após a compra.',
    },
    {
        id: 'doc-3',
        title: 'Horário de atendimento',
        content:
            'O atendimento funciona de segunda a sexta-feira das 08:00 às 17:00.',
    },
    {
        id: 'doc-4',
        title: 'Escola 42 Luanda',
        content:
            'A 42 Luanda é uma escola de programação gratuita e aberta a todos, que forma engenheiros de software altamente qualificados. O curso tem duração de 3 a 5 anos, com aulas de segunda a sexta-feira, das 8h às 18h.',
    },
    {
        id: 'doc-5',
        title: 'Julia Santana',
        content:
            'A Julia Santana é uma programadora com experiência em desenvolvimento web e mobile. Ela é formada em engenharia de software e trabalha na 42 Luanda como instrutora de programação.',
    },
];

function simulateSearch(query: string) {
    // console.log('\n[RAG] Searching:', query);

    const words = query
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean);

    const results = fakeDocuments
        .map((doc) => {
            const text = `${doc.title} ${doc.content}`.toLowerCase();

            const score = words.reduce(
                (total, word) =>
                    text.includes(word) ? total + 1 : total,
                0,
            );

            return {
                ...doc,
                score,
            };
        })
        .filter((doc) => doc.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 3);

    // console.log('[RAG] Results:', results);

    return results;
}

// --- Funções Auxiliares para Manipulação do Prompt ---

function getLastUserMessageText({ prompt }: { prompt: MiddlewarePrompt }): string | null {
    const lastMessage = prompt[prompt.length - 1];
    if (!lastMessage || lastMessage.role !== 'user') return null;

    if (typeof lastMessage.content === 'string') {
        return lastMessage.content;
    }

    if (Array.isArray(lastMessage.content)) {
        return lastMessage.content
            .filter((part) => part.type === 'text')
            .map((part) => part.text)
            .join(' ');
    }

    return null;
}

function addToLastUserMessage({ params, text }: { params: MiddlewareParams; text: string }) {
    const lastIndex = params.prompt.length - 1;
    const lastMessage = params.prompt[lastIndex];

    if (!lastMessage || lastMessage.role !== 'user') {
        return params;
    }

    // Após validar o role, o conteúdo é tipado pelo SDK como texto/ficheiro.
    // Acrescentamos apenas uma parte de texto, preservando anexos existentes.
    const updatedMessage = {
        ...lastMessage,
        content: [
            ...lastMessage.content,
            { type: 'text' as const, text: `\n\n${text}` },
        ],
    };

    const newPrompt = [...params.prompt];
    newPrompt[lastIndex] = updatedMessage;

    return { ...params, prompt: newPrompt };
}

// --- Definição do Middleware de RAG ---

export const RagMiddleware: LanguageModelV4Middleware = {
    specificationVersion: 'v4',
    transformParams: async ({ params }) => {
        const lastUserMessageText = getLastUserMessageText({
            prompt: params.prompt,
        });

        if (lastUserMessageText == null) {
            return params; // Sem mensagem do utilizador, segue sem alterações
        }

        const searchResults = simulateSearch(lastUserMessageText);

        if (searchResults.length === 0) {
            return params; // Sem resultados relevantes, mantém o prompt original
        }

        const instruction =
            'Usa a seguinte informação recuperada dos documentos para responder à questão:\n' +
            searchResults
                .map(chunk => JSON.stringify(chunk))
                .join('\n');

        return addToLastUserMessage({ params, text: instruction });
    },
};