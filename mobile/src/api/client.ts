import { API_MOCKING, API_URL } from "./config";
import { NETWORK_ERROR, ApiClientError, toApiError } from "./errors";
import type { TransportRequest, TransportResponse } from "./mock-transport";
import { clearSession, getToken, touch } from "./session";

/**
 * Único ponto de I/O da app. Os ecrãs nunca chamam `fetch`: usam os hooks de `@/api`.
 * - Bearer token tirado do expo-secure-store.
 * - Erros { code, message, rule } → ApiClientError.
 * - 401 → limpa a sessão (o SessionGate manda para "Entrar").
 * - USSD responde texto ("CON …"/"END …").
 */
type Method = TransportRequest["method"];
type Transport = (req: TransportRequest) => Promise<TransportResponse>;

/**
 * Backend fictício só no modo demonstração (QA A4). `process.env.EXPO_PUBLIC_API_MOCKING` tem de ficar
 * escrito aqui por extenso (não via `API_MOCKING`): o Expo substitui-o no build e apaga o ramo morto,
 * e com ele o `require`. Assim, com EXPO_PUBLIC_API_MOCKING=disabled, o seed e o backend não entram no bundle.
 * O `import type` acima é apagado pelo Babel.
 */
const mockTransport: Transport | null =
  (process.env.EXPO_PUBLIC_API_MOCKING ?? "enabled") === "enabled"
    ? // eslint-disable-next-line @typescript-eslint/no-require-imports
      (require("./mock-transport") as typeof import("./mock-transport")).mockTransport
    : null;

async function httpTransport(req: TransportRequest): Promise<TransportResponse> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${req.path}`, {
      method: req.method,
      headers: {
        Accept: "application/json, text/plain",
        ...(req.body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(req.token ? { Authorization: `Bearer ${req.token}` } : {}),
      },
      body: req.body !== undefined ? JSON.stringify(req.body) : undefined,
    });
  } catch {
    throw new ApiClientError(0, NETWORK_ERROR);
  }
  const text = await res.text();
  if ((res.headers.get("Content-Type") ?? "").startsWith("text/plain")) {
    return { status: res.status, body: text, contentType: "text/plain" };
  }
  let body: unknown = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = null;
    }
  }
  return { status: res.status, body };
}

export async function api<T>(method: Method, path: string, body?: unknown, opts: { auth?: boolean } = {}): Promise<T> {
  const token = opts.auth === false ? null : await getToken();
  const transport = API_MOCKING && mockTransport ? mockTransport : httpTransport;
  const res = await transport({ method, path, body, token });

  if (res.status === 401 && opts.auth !== false) {
    await clearSession("EXPIROU");
    throw toApiError(401, res.body ?? { code: "SESSAO_INVALIDA", message: "A sua sessão terminou. Entre de novo." });
  }
  if (res.status < 200 || res.status >= 300) throw toApiError(res.status, res.body);

  if (token) void touch();
  return res.body as T;
}

export const get = <T>(path: string, opts?: { auth?: boolean }) => api<T>("GET", path, undefined, opts);
export const post = <T>(path: string, body?: unknown, opts?: { auth?: boolean }) => api<T>("POST", path, body, opts);
