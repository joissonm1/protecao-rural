import type { ClientApiError, RuleCode } from "@shared/types";

/** Erro da API já tipado: { code, message, rule } + extras do cliente + status HTTP. */
export class ApiClientError extends Error implements ClientApiError {
  readonly code: string;
  readonly rule?: RuleCode;
  readonly status: number;
  /** APOLICE_DUPLICADA: apólice que já existe. */
  readonly policyId?: string;
  /** CODIGO_ERRADO / OTP_BLOQUEADO. */
  readonly attemptsLeft?: number;
  /** REENVIO_CEDO / OTP_BLOQUEADO: segundos até poder tentar de novo. */
  readonly retryInSec?: number;

  constructor(status: number, body: ClientApiError) {
    super(body.message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = body.code;
    this.rule = body.rule;
    this.policyId = body.policyId;
    this.attemptsLeft = body.attemptsLeft;
    this.retryInSec = body.retryInSec;
  }
}

export function isApiClientError(e: unknown): e is ApiClientError {
  return e instanceof ApiClientError;
}

/** O erro é deste código? */
export const hasCode = (e: unknown, ...codes: string[]) => isApiClientError(e) && codes.includes(e.code);

/** Sem rede ou servidor inacessível (status 0). */
export const NETWORK_ERROR: ClientApiError = {
  code: "SEM_LIGACAO",
  message: "Sem ligação. Verifique a Internet e tente de novo.",
};

export const isNetworkError = (e: unknown) => isApiClientError(e) && e.status === 0;

/** Mensagem humana para o agricultor (sem RN-xx no ecrã principal: a regra vai para "Detalhes"). */
export function humanMessage(e: unknown): string {
  if (isApiClientError(e)) return e.message;
  return "Alguma coisa correu mal. Tente de novo.";
}

function isApiErrorBody(x: unknown): x is ClientApiError {
  return typeof x === "object" && x !== null && typeof (x as ClientApiError).code === "string" && typeof (x as ClientApiError).message === "string";
}

export function toApiError(status: number, body: unknown): ApiClientError {
  if (isApiErrorBody(body)) return new ApiClientError(status, body);
  return new ApiClientError(status, { code: `HTTP_${status}`, message: "Alguma coisa correu mal. Tente de novo." });
}
