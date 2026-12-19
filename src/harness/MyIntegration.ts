import type { Telemetry } from 'ai';

class MyIntegration implements Telemetry {
    async onStart(event: any) {
        console.log('\n================ GENERATION START ================');

        console.log({
            type: 'generation.start',

            // Identificação
            modelId: event.modelId,
            operationId: event.operationId,
            callId: event.callId,

            // Contexto
            functionId: event.functionId,
            runtimeContext: event.runtimeContext,

            // Configuração
            temperature: event.temperature,
            maxOutputTokens: event.maxOutputTokens,
            topP: event.topP,
            topK: event.topK,
        });

        console.log('==================================================\n');
    }

    async onStepStart(event: any) {
        console.log('\n---------------- STEP START ----------------');

        console.log({
            type: 'step.start',

            stepNumber: event.stepNumber,

            modelId: event.modelId,
            operationId: event.operationId,
            callId: event.callId,

            // Configuração
            temperature: event.temperature,
            maxOutputTokens: event.maxOutputTokens,
            topP: event.topP,
            topK: event.topK,

            timestamp: new Date().toISOString(),
        });

        console.log('---------------------------------------------\n');
    }

    async onLanguageModelCallStart(event: any) {
        console.log('\n******** MODEL CALL START ********');

        console.log({
            type: 'model.call.start',

            modelId: event.modelId,
            provider: event.provider,

            operationId: event.operationId,
            callId: event.callId,

            // Input
            prompt: event.prompt,
            messages: event.messages,

            // Configuração
            settings: event.settings,

            // Tools
            tools: event.tools,

            timestamp: new Date().toISOString(),
        });

        console.log('**********************************\n');
    }

    async onLanguageModelCallEnd(event: any) {
        console.log('\n******** MODEL CALL END ********');

        console.log({
            type: 'model.call.end',

            // Modelo
            requestedModel: event.modelId,
            responseModel: event.response?.model,

            provider: event.provider,

            // Response
            responseId: event.response?.id,
            finishReason: event.response?.finishReason,

            // Tokens
            usage: {
                inputTokens: event.usage?.inputTokens,
                outputTokens: event.usage?.outputTokens,
                totalTokens:
                    (event.usage?.inputTokens ?? 0) +
                    (event.usage?.outputTokens ?? 0),
            },

            // Performance
            durationMs: event.durationMs,

            // Provider metadata
            providerMetadata: event.providerMetadata,

            // Response
            text: event.response?.text,

            // Tool calls
            toolCalls: event.response?.toolCalls,

            timestamp: new Date().toISOString(),
        });

        console.log('********************************\n');
    }

    async onToolExecutionStart(event: any) {
        console.log('\n++++++++++++ TOOL START ++++++++++++');

        console.log({
            type: 'tool.start',

            toolName: event.toolCall?.toolName,
            toolCallId: event.toolCall?.toolCallId,

            // Argumentos enviados pela IA
            args: event.toolCall?.args,

            // Contexto da tool
            toolContext: event.toolContext,

            timestamp: new Date().toISOString(),
        });

        console.log('++++++++++++++++++++++++++++++++++++\n');
    }

    async onToolExecutionEnd(event: any) {
        console.log('\n++++++++++++ TOOL END ++++++++++++++');

        const success =
            event.toolOutput?.type === 'tool-result';

        console.log({
            type: 'tool.end',

            toolName: event.toolCall?.toolName,
            toolCallId: event.toolCall?.toolCallId,

            success,

            // Argumentos
            args: event.toolCall?.args,

            // Resultado
            result: success
                ? event.toolOutput?.result
                : undefined,

            // Erro
            error: !success
                ? event.toolOutput?.error
                : undefined,

            // Performance
            executionMs: event.toolExecutionMs,

            timestamp: new Date().toISOString(),
        });

        console.log('++++++++++++++++++++++++++++++++++++\n');
    }

    async onStepEnd(event: any) {
        console.log('\n---------------- STEP END ----------------');

        console.log({
            type: 'step.end',

            stepNumber: event.stepNumber,

            // Modelo
            modelId: event.modelId,

            // Finish
            finishReason: event.finishReason,

            // Tokens
            usage: {
                inputTokens: event.usage?.inputTokens,
                outputTokens: event.usage?.outputTokens,
                totalTokens: event.usage?.totalTokens,
            },

            // Response
            text: event.text,

            // Tool calls
            toolCalls: event.toolCalls,

            // Tool results
            toolResults: event.toolResults,

            // Provider metadata
            providerMetadata: event.providerMetadata,

            timestamp: new Date().toISOString(),
        });

        console.log('---------------------------------------------\n');
    }

    async onEnd(event: any) {
        console.log('\n================ GENERATION END =================');

        console.log({
            type: 'generation.end',

            // Identificação
            modelId: event.modelId,
            operationId: event.operationId,
            callId: event.callId,

            // Resultado
            finishReason: event.finishReason,

            // Tokens
            usage: {
                inputTokens: event.usage?.inputTokens,
                outputTokens: event.usage?.outputTokens,
                totalTokens: event.usage?.totalTokens,
            },

            // Steps
            steps: event.steps?.length,

            // Response
            text: event.text,

            // Tool calls
            toolCalls: event.toolCalls,

            // Provider metadata
            providerMetadata: event.providerMetadata,

            timestamp: new Date().toISOString(),
        });

        console.log('==================================================\n');
    }

    async onAbort(event: any) {
        console.log('\n!!!!!!!!!!!!!!!! GENERATION ABORTED !!!!!!!!!!!!!!!!');

        console.log({
            type: 'generation.abort',

            modelId: event.modelId,
            callId: event.callId,

            // Steps executados antes do abort
            finishedSteps: event.steps?.length,

            // Motivo
            reason: event.reason,

            timestamp: new Date().toISOString(),
        });

        console.log('!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!\n');
    }
}

export function myIntegration(): Telemetry {
    return new MyIntegration();
}