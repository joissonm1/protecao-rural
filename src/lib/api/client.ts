import createClient, { type Middleware } from "openapi-fetch";
import type { ApiError } from "@/types";
import { useSession } from "@/stores/session";
import { API_BASE, mocksReady } from "./config";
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

export const api = createClient<paths>({ baseUrl: API_BASE });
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
