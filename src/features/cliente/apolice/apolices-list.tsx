"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FileText } from "lucide-react";
import { useClientPolicies } from "@/lib/api";
import { formatKz } from "@/lib/format";
import { Button } from "@/components/ui/button-custom";
import { StatusBadge } from "@/components/shared/status-badge";
import { ClientPage, ErrorAlert, StateScreen, seasonOf } from "../shared";

/** Lista das apólices (vai directo para a única, se só houver uma). */
export function ApolicesList() {
  const router = useRouter();
  const q = useClientPolicies();
  const list = q.data;
  useEffect(() => {
    if (list?.length === 1) router.replace(`/apolices/${list[0]!.id}`);
  }, [list, router]);

  if (list && list.length === 0) {
    return (
      <ClientPage title="A minha apólice" aside={false}>
        <StateScreen
          icon={FileText}
          tone="gray"
          title="Ainda não tem apólice"
          actions={
            <Button asChild className="w-full">
              <Link href="/simular">Simular o seguro</Link>
            </Button>
          }
        >
          <p>Simule o seguro para ver quanto paga e quanto pode receber.</p>
        </StateScreen>
      </ClientPage>
    );
  }
  return (
    <ClientPage title="As minhas apólices" aside={false}>
      <ErrorAlert error={q.error} />
      {list && list.length > 1 ? (
        <ul className="flex flex-col gap-3">
          {list.map((p) => (
            <li key={p.id}>
              <Link
                href={`/apolices/${p.id}`}
                className="flex min-h-12 flex-col gap-2 rounded-[20px] bg-surface-muted p-4 text-text no-underline hover:border-primary hover:text-text"
              >
                <span className="flex flex-wrap items-center justify-between gap-2">
                  <strong className="font-display text-[16px] text-primary tabular">
                    {p.id}
                  </strong>
                  <StatusBadge kind="policy" status={p.status} />
                </span>
                <span className="text-sm text-text-2">
                  Campanha {seasonOf(p.windowStart)} · {p.farm.municipio} ·
                  capital {formatKz(p.capital)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="h-32 animate-pulse rounded-card bg-primary-tint" />
      )}
    </ClientPage>
  );
}
