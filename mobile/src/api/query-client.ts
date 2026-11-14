import { QueryClient } from "@tanstack/react-query";
import { isApiClientError } from "./errors";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Não repetir erros de negócio (4xx); repetir uma vez falhas de rede/servidor.
      retry: (count, e) => (isApiClientError(e) && e.status >= 400 && e.status < 500 ? false : count < 1),
    },
    mutations: { retry: false },
  },
});
