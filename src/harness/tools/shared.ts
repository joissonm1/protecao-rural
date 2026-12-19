// Estruturas devolvidas pela API variam por endpoint.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Raw = Record<string, any>;

type ToolResult = Record<string, unknown>;

export function withToolLogging<TInput, TOutput>(
  toolName: string,
  execute: (input: TInput) => Promise<TOutput>,
) {
  return async (input: TInput): Promise<TOutput> => {
    const startedAt = Date.now();
    const executionId = crypto.randomUUID();
    const inputKeys = input && typeof input === "object" ? Object.keys(input as object) : [];

    console.info("[nossa-ai:tool:start]", {
      executionId,
      tool: toolName,
      inputKeys,
      startedAt: new Date(startedAt).toISOString(),
    });

    try {
      const result = await execute(input);
      const durationMs = Date.now() - startedAt;
      const hasError = Boolean(
        result && typeof result === "object" && "error" in result &&
        (result as ToolResult).error,
      );

      console.info(hasError ? "[nossa-ai:tool:failed]" : "[nossa-ai:tool:success]", {
        executionId,
        tool: toolName,
        durationMs,
        resultKeys: result && typeof result === "object" ? Object.keys(result as object) : [],
        ...(hasError ? { reason: String((result as ToolResult).error) } : {}),
      });

      return result;
    } catch (error) {
      console.error("[nossa-ai:tool:exception]", {
        executionId,
        tool: toolName,
        durationMs: Date.now() - startedAt,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  };
}

export function safeToolError(error: unknown) {
  const details = error && typeof error === "object"
    ? error as { name?: string; message?: string; status?: number; body?: unknown; cause?: unknown }
    : undefined;

  // Diagnóstico apenas no servidor. Nunca registar token, headers ou dados pessoais da resposta.
  console.error("[nossa-ai:backend:error]", {
    name: details?.name ?? typeof error,
    message: details?.message ?? String(error),
    status: details?.status ?? null,
    responseBody: details?.body ?? null,
    cause: details?.cause instanceof Error ? details.cause.message : undefined,
  });

  const status = Number(details?.status);
  if (status === 401 || status === 403) return "A sessão não tem autorização para consultar estes dados.";
  if (status === 404) return "Não foram encontrados registos para esta consulta.";
  if (status === 0) return "Sem ligação ao servidor. Verifique a configuração e disponibilidade do backend.";
  return "Não foi possível consultar o sistema neste momento. Consulte os logs do servidor para identificar a causa.";
}
