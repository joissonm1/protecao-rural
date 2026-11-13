"use client";
import { MessageSquareText } from "lucide-react";
import { useSmsInbox } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { formatPhone } from "./format";

/** Caixa de SMS SIMULADA (só demonstração): é o único sítio onde aparece o código OTP. Mais recente primeiro. */
export function SmsInbox({ phone }: { phone: string }) {
  const inbox = useSmsInbox(phone, { refetchInterval: 2000 });
  const list = [...(inbox.data ?? [])].sort((a, b) => Date.parse(b.at) - Date.parse(a.at) || b.id.localeCompare(a.id));
  return (
    <section aria-label="Caixa de SMS (simulada)" className="flex flex-col gap-3 rounded-card border-2 border-dashed border-warning bg-surface p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-base font-bold">
          <MessageSquareText className="size-5 text-warning" aria-hidden />
          Caixa de SMS (simulada)
        </h2>
        <Badge tone="warn">SIMULADO</Badge>
      </div>
      <p className="text-small text-text-2">
        Telefone +244 {formatPhone(phone)}. Na vida real esta mensagem chega ao telemóvel.
      </p>
      <ul aria-live="polite" className="flex max-h-80 flex-col gap-2 overflow-auto">
        {list.length === 0 ? <li className="text-small text-text-2">Ainda não há mensagens.</li> : null}
        {list.map((m) => (
          <li key={m.id} className="rounded-control bg-surface-muted p-3 text-sm leading-snug">
            <p className="break-words">{m.text}</p>
            <p className="mt-1 text-caption text-text-2 tabular">{formatDateTime(m.at)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
