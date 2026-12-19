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
/** Avisos lidos neste browser (o backend não os guarda). Só ids. Listado em /cookies. */
const READ_KEY = "pr-read-notices";
const webReadStore = {
  load: async () => {
    try {
      return JSON.parse(localStorage.getItem(READ_KEY) ?? "[]") as string[];
    } catch {
      return [];
    }
  },
  save: async (ids: string[]) => localStorage.setItem(READ_KEY, JSON.stringify(ids)),
};
async function gatewayFetch(request: Request): Promise<Response> {
  gateway ??= createGateway(BACKEND_BASE, (...a) => globalThis.fetch(...a), {
    readStore: webReadStore,
    // Gateway USSD (Africa's Talking) atrás do rewrite /ussd-gw, só quando USSD_GATEWAY_URL está definido (decisão 172).
    ussd: process.env.NEXT_PUBLIC_USSD_GATEWAY === "enabled" ? { url: "/ussd-gw", fetch: (...a) => globalThis.fetch(...a) } : undefined,
  });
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

/**
 * PDF oficial da apólice (certificado emitido pelo backend). O gateway diz onde está; aqui descarrega-se
 * com o token da sessão (cliente ou gestor) e guarda-se com o número da apólice como nome.
 */
export async function downloadOfficialPdf(policyId: string): Promise<void> {
  const link = await unwrap(api.GET("/policies/{id}/pdf-link", { params: { path: { id: policyId } } }));
  const token = useSession.getState().token;
  let res: Response;
  try {
    res = await globalThis.fetch(link.url, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
  } catch {
    throw new ApiRequestError({ code: "SEM_LIGACAO", message: "Sem ligação ao servidor. Verifique a Internet e tente de novo." }, 0);
  }
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as ApiError | null;
    if (res.status === 401) useSession.getState().clear();
    throw new ApiRequestError(body?.message ? body : { code: `HTTP_${res.status}`, message: "Não foi possível obter o PDF. Tente de novo." }, res.status);
  }
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = url;
  a.download = link.filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
