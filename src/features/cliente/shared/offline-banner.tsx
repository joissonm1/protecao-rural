"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { WifiOff } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { formatDateTime } from "@/lib/format";

const subscribe = (cb: () => void) => {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
};

/** "Sem ligação. Mostramos os dados de dd/mm às hh:mm." com a hora da última resposta guardada do cliente. */
export function OfflineBanner() {
  const online = useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
  const qc = useQueryClient();
  const [last, setLast] = useState<number>(0);
  useEffect(() => {
    if (online) return;
    const t = qc
      .getQueryCache()
      .findAll({ queryKey: ["cliente"] })
      .reduce((m, q) => Math.max(m, q.state.dataUpdatedAt), 0);
    setLast(t);
  }, [online, qc]);
  if (online) return null;
  const [d, h] = last ? formatDateTime(new Date(last).toISOString()).split(" ") : [null, null];
  return (
    <div role="status" className="flex items-center justify-center gap-2 bg-neutral-bg px-4 py-2 text-sm font-semibold text-text print:hidden">
      <WifiOff className="size-4" aria-hidden />
      {d ? `Sem ligação. Mostramos os dados de ${d!.slice(0, 5)} às ${h}.` : "Sem ligação."}
    </div>
  );
}
