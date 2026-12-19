"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type * as React from "react";
import { MOCKING_ENABLED, markMocksReady } from "@/lib/api/config";

/** Arranca o MSW (só em desenvolvimento) antes de renderizar, para nenhum pedido escapar aos mocks. */
function useMocks() {
  const [ready, setReady] = useState(!MOCKING_ENABLED);
  useEffect(() => {
    if (!MOCKING_ENABLED) {
      // Backend real: remove o service worker do MSW que tenha ficado de uma sessão com mocks.
      navigator.serviceWorker
        ?.getRegistrations()
        .then((regs) => regs.filter((r) => r.active?.scriptURL.endsWith("/mockServiceWorker.js")).forEach((r) => r.unregister()))
        .catch(() => undefined);
      return;
    }
    import("@/mocks/browser")
      .then(({ worker }) => worker.start({ onUnhandledRequest: "bypass", quiet: true }))
      .then(() => {
        markMocksReady();
        setReady(true);
      });
  }, []);
  return ready;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        // Ao voltar ao separador os dados são pedidos de novo: o que se faz na app aparece na web (decisão 152).
        defaultOptions: { queries: { staleTime: 10_000, retry: 1, refetchOnWindowFocus: true } },
      }),
  );
  const ready = useMocks();
  // A landing (/) é sobretudo estática: mostra-se logo; os pedidos esperam pelo MSW no cliente da API.
  const open = usePathname() === "/";

  return (
    <QueryClientProvider client={client}>
      {ready || open ? children : null}
      {/* Ferramenta de depuração: só com NEXT_PUBLIC_QUERY_DEVTOOLS=true em desenvolvimento. */}
      {process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_QUERY_DEVTOOLS === "true" ? (
        <ReactQueryDevtools buttonPosition="bottom-left" />
      ) : null}
    </QueryClientProvider>
  );
}
