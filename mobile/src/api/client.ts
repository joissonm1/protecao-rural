import { createGateway } from "@shared/lib/api/gateway";
import { API_MOCKING, API_URL } from "./config";
import { toApiError } from "./errors";
import type { TransportRequest, TransportResponse } from "./mock-transport";
import { clearSession, getToken, touch } from "./session";
import AsyncStorage from "@react-native-async-storage/async-storage";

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
  process.env.EXPO_PUBLIC_API_MOCKING === "enabled"
    ? // eslint-disable-next-line @typescript-eslint/no-require-imports
      (require("./mock-transport") as typeof import("./mock-transport")).mockTransport
    : null;

/**
 * Backend real (EXPO_PUBLIC_API_URL): o gateway partilhado com a web traduz o contrato do front para as
 * rotas reais (../src/lib/api/gateway) e devolve os mesmos tipos. Um só gateway (guarda o mapa de ids).
 */
// Avisos lidos guardados no telemóvel (o backend não tem rota para os marcar): só ids, em AsyncStorage.
const READ_KEY = "pr.readNotices.v1";
const gateway = createGateway(API_URL, undefined, {
  readStore: {
    load: async () => JSON.parse((await AsyncStorage.getItem(READ_KEY)) ?? "[]") as string[],
    save: (ids) => AsyncStorage.setItem(READ_KEY, JSON.stringify(ids)),
  },
});
const httpTransport: Transport = (req) => gateway.handle(req);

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
