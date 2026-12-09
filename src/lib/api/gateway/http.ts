/**
 * Pedido HTTP ao backend real (../protecao-rural-backend, rotas /api/v1). TS puro: corre na web e na app
 * Expo (sem pacotes, sem DOM além de `fetch`). Erros do backend chegam como { code, message, rule } (regra 8);
 * aqui só se traduz o `code` para os códigos que os ecrãs já tratam (ver ERROR_CODES).
 */
import type { ClientApiError } from "../../../types";

export interface GatewayRequest {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  /** Caminho do contrato do front, com query (ex.: "/admin/policies?status=ACTIVA"). */
  path: string;
  body?: unknown;
  token?: string | null;
}

export interface GatewayResponse {
  status: number;
  body: unknown;
  contentType?: "application/json" | "text/plain";
}

/** Erro já no formato do front. Lançado pelos adaptadores; o router converte-o em resposta. */
export class GatewayError extends Error {
  constructor(
    public readonly status: number,
    public readonly body: ClientApiError,
  ) {
    super(body.message);
  }
}

/**
 * Códigos do backend → códigos que os ecrãs do cliente já tratam (hasCode / code ===).
 * Os que não estão aqui passam como vêm; a mensagem é sempre a do backend.
 */
const ERROR_CODES: Record<string, string> = {
  SUBSCRIPTION_WINDOW_CLOSED: "JANELA_FECHADA",
  INVALID_SUBSCRIPTION_WINDOW: "JANELA_FECHADA",
  DUPLICATE_ACTIVE_POLICY: "APOLICE_DUPLICADA",
  QUOTE_EXPIRED: "SIMULACAO_EXPIRADA",
  INVALID_OTP: "CODIGO_ERRADO",
  INVALID_OTP_OR_USER: "CODIGO_ERRADO",
  AUTH_OTP_VERIFY_FAILED: "CODIGO_ERRADO",
  INVALID_FARM_AREA: "AREA_INVALIDA",
  REGION_NOT_COVERED: "FORA_DA_REGIAO",
  NON_VEGETAL_AREA: "FORA_DA_REGIAO",
  PHONE_ALREADY_REGISTERED: "TELEFONE_JA_REGISTADO",
  POLICY_ALREADY_PAID: "PREMIO_JA_PAGO",
  EMPTY_COMPLAINT_DESCRIPTION: "TEXTO_CURTO",
  PREMIUM_PAYMENT_FAILED: "PAGAMENTO_FALHADO",
};

export const NETWORK_ERROR: ClientApiError = {
  code: "SEM_LIGACAO",
  message: "Sem ligação ao servidor. Verifique a Internet e tente de novo.",
};

function toError(status: number, body: unknown): GatewayError {
  const b = body as Partial<ClientApiError> | null;
  if (b && typeof b.code === "string" && typeof b.message === "string") {
    return new GatewayError(status, { ...b, code: ERROR_CODES[b.code] ?? b.code, message: b.message } as ClientApiError);
  }
  return new GatewayError(status, { code: `HTTP_${status}`, message: "Alguma coisa correu mal. Tente de novo." });
}

export interface Backend {
  get<T>(path: string, token?: string | null): Promise<T>;
  post<T>(path: string, body?: unknown, token?: string | null): Promise<T>;
  /** Texto simples (USSD responde "CON …" / "END …"). */
  postText(path: string, body: unknown, token?: string | null): Promise<string>;
  patch<T>(path: string, body?: unknown, token?: string | null): Promise<T>;
  del<T>(path: string, token?: string | null): Promise<T>;
  /** Endereço completo de uma rota (para ficheiros que o front descarrega directamente, como o PDF). */
  url(path: string): string;
}

export function createBackend(baseUrl: string, fetchImpl: typeof fetch = (...a) => fetch(...a)): Backend {
  const base = baseUrl.replace(/\/$/, "");

  async function call(method: string, path: string, body: unknown, token: string | null | undefined, text: boolean) {
    let res: Response;
    try {
      res = await fetchImpl(`${base}${path}`, {
        method,
        headers: {
          Accept: text ? "text/plain, application/json" : "application/json",
          ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    } catch {
      throw new GatewayError(0, NETWORK_ERROR);
    }
    const raw = await res.text();
    let parsed: unknown = raw;
    if (!text || !res.ok) {
      try {
        parsed = raw ? JSON.parse(raw) : null;
      } catch {
        parsed = null;
      }
    }
    if (!res.ok) throw toError(res.status, parsed);
    return parsed;
  }

  return {
    get: (path, token) => call("GET", path, undefined, token, false) as Promise<never>,
    post: (path, body, token) => call("POST", path, body ?? {}, token, false) as Promise<never>,
    postText: (path, body, token) => call("POST", path, body, token, true) as Promise<string>,
    patch: (path, body, token) => call("PATCH", path, body ?? {}, token, false) as Promise<never>,
    del: (path, token) => call("DELETE", path, undefined, token, false) as Promise<never>,
    url: (path) => `${base}${path}`,
  };
}
