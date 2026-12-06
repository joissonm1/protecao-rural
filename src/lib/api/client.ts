import createClient, { type Middleware } from "openapi-fetch";
import type { ApiError } from "@/types";
import { useSession } from "@/stores/session";
import { API_BASE, BACKEND_BASE, MOCKING_ENABLED, mocksReady } from "./config";
import { createGateway } from "./gateway";
import type { paths } from "./schema";

const auth: Middleware = {
  async onRequest({ request }) {
    await mocksReady;
    const token = useSession.getState().token;
    if (token) request.headers.set("Authorization", `Bearer ${token}`);
    return request;
  },
  onResponse({ response }) {
    if (response.status === 401) useSession.getState().clear();
    return response;
  },
};

/**
 * Sem MSW, os pedidos do contrato do front passam pelo gateway, que chama o backend real e devolve
 * os tipos de `src/types` (src/lib/api/gateway). Um só gateway por separador (guarda o mapa de ids).
 */
let gateway: ReturnType<typeof createGateway> | null = null;
async function gatewayFetch(request: Request): Promise<Response> {
  gateway ??= createGateway(BACKEND_BASE, (...a) => globalThis.fetch(...a));
  const url = new URL(request.url);
  const base = new URL(API_BASE, url.origin).pathname.replace(/\/$/, "");
  const path = url.pathname.startsWith(base) ? url.pathname.slice(base.length) : url.pathname;
  const text = request.method === "GET" || request.method === "HEAD" ? "" : await request.text();
  let body: unknown;
  try {
    body = text ? JSON.parse(text) : undefined;
  } catch {
    body = undefined;
  }
  const token = request.headers.get("Authorization")?.replace(/^Bearer\s+/i, "") ?? null;
  const res = await gateway.handle({ method: request.method as "GET", path: `${path}${url.search}`, body, token });
  const isText = res.contentType === "text/plain";
  return new Response(isText ? String(res.body) : JSON.stringify(res.body), {
    status: res.status,
    headers: { "Content-Type": isText ? "text/plain; charset=utf-8" : "application/json" },
  });
}

export const api = createClient<paths>(
  MOCKING_ENABLED ? { baseUrl: API_BASE } : { baseUrl: API_BASE, fetch: gatewayFetch },
);
api.use(auth);

/** Erro tipado com o formato da API: { code, message, rule }. */
export class ApiRequestError extends Error {
  constructor(public readonly body: ApiError, public readonly status: number) {
    super(body.message);
  }
}

/** Desembrulha a resposta do openapi-fetch: devolve `data` ou lança ApiRequestError. */
export async function unwrap<D>(
  p: Promise<{ data?: D; error?: unknown; response: Response }>,
): Promise<D> {
  const { data, error, response } = await p;
  if (error !== undefined || data === undefined) {
    const body = (error as ApiError | undefined) ?? { code: "ERRO", message: response.statusText };
    throw new ApiRequestError(body, response.status);
  }
  return data;
}
