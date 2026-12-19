import type { Telemetry } from 'ai';

type TelemetryEvent<K extends keyof Telemetry> =
    NonNullable<Telemetry[K]> extends (event: infer Event) => unknown
        ? Event
        : never;

class MyIntegration implements Telemetry {
    async onStart(event: TelemetryEvent<"onStart">) {
        console.log('\n================ GENERATION START ================');
        console.log({ type: 'generation.start', ...event });
        console.log('==================================================\n');
    }

    async onStepStart(event: TelemetryEvent<"onStepStart">) {
        console.log('\n---------------- STEP START ----------------');
        console.log({ type: 'step.start', ...event });
        console.log('---------------------------------------------\n');
    }

    async onLanguageModelCallStart(event: TelemetryEvent<"onLanguageModelCallStart">) {
        console.log('\n******** MODEL CALL START ********');
        console.log({ type: 'model.call.start', ...event });
        console.log('**********************************\n');
    }

    async onLanguageModelCallEnd(event: TelemetryEvent<"onLanguageModelCallEnd">) {
        console.log('\n******** MODEL CALL END ********');
        console.log({ type: 'model.call.end', ...event });
        console.log('********************************\n');
    }

    async onToolExecutionStart(event: TelemetryEvent<"onToolExecutionStart">) {
        console.log('\n++++++++++++ TOOL START ++++++++++++');
        console.log({ type: 'tool.start', ...event });
        console.log('++++++++++++++++++++++++++++++++++++\n');
    }

    async onToolExecutionEnd(event: TelemetryEvent<"onToolExecutionEnd">) {
        console.log('\n++++++++++++ TOOL END ++++++++++++++');
        console.log({ type: 'tool.end', ...event });
        console.log('++++++++++++++++++++++++++++++++++++\n');
    }

    async onStepEnd(event: TelemetryEvent<"onStepEnd">) {
        console.log('\n---------------- STEP END ----------------');
        console.log({ type: 'step.end', ...event });
        console.log('---------------------------------------------\n');
    }

    async onEnd(event: TelemetryEvent<"onEnd">) {
        console.log('\n================ GENERATION END =================');
        console.log({ type: 'generation.end', ...event });
        console.log('==================================================\n');
    }

    async onAbort(event: TelemetryEvent<"onAbort">) {
        console.log('\n!!!!!!!!!!!!!!!! GENERATION ABORTED !!!!!!!!!!!!!!!!');
        console.log({ type: 'generation.abort', ...event });
        console.log('!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!\n');
    }
}

export function myIntegration(): Telemetry {
    return new MyIntegration();
}
