"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Banknote, BellOff, CloudRain, FileCheck2, MessageSquareWarning, SearchCheck, ShieldCheck, Trophy, type LucideIcon } from "lucide-react";
import type { NotificationKind } from "@/types";
import { useMarkNotificationsRead, useNotifications } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { Button } from "@/components/ui/button-custom";
import { cn } from "@/lib/utils";
import { ClientPage, ErrorAlert, StateScreen, useMainPolicy, CLIENT_DEMO } from "../shared";
import { ClaimCard } from "./claim-card";

const KIND: Record<NotificationKind, { icon: LucideIcon; cls: string }> = {
  APOLICE_EMITIDA: { icon: FileCheck2, cls: "bg-primary-tint text-primary" },
  MONITORIZACAO: { icon: ShieldCheck, cls: "bg-success-bg text-success" },
  ALERTA_CHUVA: { icon: CloudRain, cls: "bg-info-bg text-info" },
  RESULTADO: { icon: Trophy, cls: "bg-warning-bg text-warning" },
  PAGAMENTO: { icon: Banknote, cls: "bg-success-bg text-success" },
  DADOS_EM_CONFIRMACAO: { icon: SearchCheck, cls: "bg-info-bg text-info" },
  RECLAMACAO: { icon: MessageSquareWarning, cls: "bg-neutral-bg text-text-2" },
};

/** C7: indemnização por apólice e mensagens (as não lidas ficam marcadas nesta visita e passam a lidas). */
export function AvisosScreen() {
  const notes = useNotifications();
  const mark = useMarkNotificationsRead();
  const { policies } = useMainPolicy();
  const [unreadAtOpen, setUnreadAtOpen] = useState<Set<string> | null>(null);
  const marked = useRef(false);

  useEffect(() => {
    if (!notes.data || marked.current) return;
    marked.current = true;
    const unread = notes.data.filter((n) => !n.read).map((n) => n.id);
    setUnreadAtOpen(new Set(unread));
    if (unread.length) mark.mutate({ ids: unread });
  }, [notes.data, mark]);

  const list = notes.data ?? [];
  const isUnread = (id: string, read: boolean) => !read || unreadAtOpen?.has(id);

  return (
    <ClientPage title="Avisos">
      <ErrorAlert error={notes.error} />
      {policies.map((p) => (
        <ClaimCard key={p.id} policy={p} />
      ))}
      <h2 className="label-caps font-sans">Mensagens</h2>
      {notes.data && list.length === 0 ? (
        <StateScreen icon={BellOff} tone="gray" title="Ainda não há avisos" className="py-6">
          <p>Avisamos aqui e por SMS quando houver novidades sobre a sua apólice.</p>
        </StateScreen>
      ) : null}
      {!notes.data && !notes.error ? <div className="h-48 animate-pulse rounded-card bg-primary-tint" /> : null}
      <ul className="flex flex-col gap-2.5">
        {list.map((n) => {
          const k = KIND[n.kind] ?? KIND.MONITORIZACAO;
          const Icon = k.icon;
          const unread = isUnread(n.id, n.read);
          return (
            <li key={n.id} className={cn("flex items-start gap-3 rounded-card border bg-surface px-4 py-3.5", unread ? "border-info" : "border-border")}>
              <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-card", k.cls)}>
                <Icon className="size-5" strokeWidth={1.75} aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-sans text-[15px] font-bold">{n.title}</h3>
                <p className="mt-0.5 text-base leading-[1.45]">{n.text}</p>
                <p className="mt-1.5 text-caption text-text-2 tabular">{formatDateTime(n.at).replace(" ", " · ")}</p>
              </div>
              {unread ? (
                <span className="mt-1.5 flex items-center">
                  <span aria-hidden className="size-2 rounded-full bg-info" />
                  <span className="sr-only">Não lida</span>
                </span>
              ) : null}
            </li>
          );
        })}
      </ul>
      {policies.length ? (
        <Button asChild variant="secondary" className="w-full">
          <Link href="/reclamacao">Fazer uma reclamação</Link>
        </Button>
      ) : null}
      {CLIENT_DEMO ? <p className="text-center text-caption text-text-2">Dados fictícios de demonstração.</p> : null}
    </ClientPage>
  );
}
