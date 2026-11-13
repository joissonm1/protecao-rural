"use client";
import { MessageCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useSmsInbox } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { formatPhone } from "./ussd-model";

/** Caixa de SMS simulada do telefone (RN-37: sempre SIMULADO). Mais recentes primeiro. */
export function SmsInbox({ phone }: { phone: string }) {
  const { data, isPending, isError } = useSmsInbox(phone);
  const sms = [...(data ?? [])].sort((a, b) => b.at.localeCompare(a.at));

  return (
    <section aria-labelledby="sms-title" className="flex flex-col gap-3 rounded-card border border-border bg-surface p-[18px]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="sms-title" className="flex items-center gap-2 text-base font-bold">
          <MessageCircle className="size-[18px] shrink-0 text-primary" aria-hidden />
          SMS recebidos · <span className="tabular">{formatPhone(phone)}</span>
        </h2>
        <Badge tone="warn">Simulado</Badge>
      </div>

      {isPending ? (
        <p className="text-small text-text-2">A carregar SMS…</p>
      ) : isError ? (
        <p role="alert" className="text-small text-error">
          Não foi possível ler a caixa de SMS. Tente de novo dentro de momentos.
        </p>
      ) : sms.length === 0 ? (
        <p className="rounded-card bg-bg px-3.5 py-3 text-small text-text-2">
          Ainda não há SMS para este número. Adira pelo menu 2 ou peça um código na app para ver mensagens aqui.
        </p>
      ) : (
        <ul aria-live="polite" className="flex max-h-[420px] flex-col gap-2.5 overflow-y-auto">
          {sms.map((s) => (
            <li key={s.id} className="rounded-card bg-bg px-3.5 py-3">
              <div className="mb-1 flex items-center justify-between gap-2">
                <time dateTime={s.at} className="text-[11px] text-text-2 tabular">
                  {formatDateTime(s.at)}
                </time>
                <Badge tone="warn" size="sm">
                  SIMULADO
                </Badge>
              </div>
              <p className="font-mono text-small leading-[1.45] break-words">{s.text}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
