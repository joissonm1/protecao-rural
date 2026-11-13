"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useEffect, useState } from "react";
import type * as React from "react";
import { MOCKING_ENABLED } from "@/lib/api/config";

/** Arranca o MSW (só em desenvolvimento) antes de renderizar, para nenhum pedido escapar aos mocks. */
function useMocks() {
  const [ready, setReady] = useState(!MOCKING_ENABLED);
  useEffect(() => {
    if (!MOCKING_ENABLED) return;
    import("@/mocks/browser")
      .then(({ worker }) => worker.start({ onUnhandledRequest: "bypass", quiet: true }))
      .then(() => setReady(true));
  }, []);
  return ready;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false } },
      }),
  );
  const ready = useMocks();

  return (
    <QueryClientProvider client={client}>
      {ready ? children : null}
      {process.env.NODE_ENV === "development" ? <ReactQueryDevtools buttonPosition="top-right" /> : null}
    </QueryClientProvider>
  );
}
