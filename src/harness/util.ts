import path from 'path';
import { google, GoogleLanguageModelOptions } from '@ai-sdk/google';
import { cohere } from '@ai-sdk/cohere';
import { mistral } from '@ai-sdk/mistral';
import { groq } from '@ai-sdk/groq';
import { createOllama } from 'ai-sdk-ollama';
import { readFileSync } from 'fs';
import { uploadSkill as _uploadSkill, createProviderRegistry, gateway } from 'ai';

const ollama = createOllama({ baseURL: process.env.OLLAMA_API_URL || 'http://localhost:11434' });

export const GOOGLE_MODELS = ["gemini-2.5-flash"];
export const MISTRAL_MODELS = ["mistral-small-2603"];
export const COHERE_MODELS = ["command-a-03-2025"];
export const GROQ_MODELS = ["qwen/qwen3.6-27b"];

export function getModel(modelName = "gemini-2.5-flash") {
    const selectedModel = modelName || GOOGLE_MODELS[0];

    if (GOOGLE_MODELS.includes(selectedModel)) return google(selectedModel);
    else if (MISTRAL_MODELS.includes(selectedModel)) return mistral(selectedModel);
    else if (COHERE_MODELS.includes(selectedModel)) return cohere(selectedModel);
    else if (GROQ_MODELS.includes(selectedModel)) return groq(selectedModel);
    // Nome desconhecido: o modelo por omissão (antes ia para o Ollama com qualquer nome vindo do browser).
    else if (process.env.NODE_ENV === "development" && process.env.OLLAMA_API_URL) return ollama(selectedModel);
    else return google(GOOGLE_MODELS[0]);
}

export const registry = createProviderRegistry({
    // register provider with prefix and default setup using gateway:
    gateway,

    // register provider with prefix and direct provider import:
    cohere,
    mistral,
    groq,
    ollama,
});

export async function uploadSkill() {
    const { providerReference } = await _uploadSkill({
        api: cohere,
        files: [
            {
                path: 'SKILL.md',
                data: readFileSync(path.join(process.cwd(), 'src/harness/skills/SKILL.md')),
            },
        ],
        displayTitle: 'QR Code',
    });

    return providerReference;
}