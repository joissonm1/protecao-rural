"use client";
import { useState } from "react";
import { KeyRound, MessageSquare } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useDemoSms } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import type { DemoSms } from "@/types";

/** Nome legível do tipo de SMS do backend (rótulo, não regra). */
const KIND_LABEL: Record<string, string> = {
  OTP: "Código de acesso",
  POLICY_ISSUED: "Apólice emitida",
  PAYMENT_CONFIRMED: "Pagamento confirmado",
  PREMIUM_PAID: "Prémio pago",
};
const kindLabel = (k: string) => KIND_LABEL[k] ?? "Aviso";

/** "923794545" → "923 794 545" */
const spacedPhone = (p: string) =>
  p.replace(/(\d{3})(\d{3})(\d{3})/, "$1 $2 $3");

/**
 * G9 · SMS enviados. O canal SMS é simulado: nada chega ao telemóvel. Na demonstração, o código de
 * acesso do agricultor lê-se aqui (rota `/demo/sms-outbox`, só Gestor). Actualiza a cada 5 s.
 */
export function SmsCard() {
  const sms = useDemoSms();
  const [filter, setFilter] = useState("");
  const digits = filter.replace(/\D/g, "");
  const list = (sms.data ?? []).filter(
    (m) => !digits || m.phone.includes(digits),
  );

  return (
    <Card
      className="flex flex-[1_1_520px] flex-col gap-3.5 p-[22px]"
      aria-label="SMS enviados"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-section font-bold">
          <MessageSquare className="size-5 text-primary" aria-hidden /> SMS
          enviados
        </h2>
        <Badge tone="warn">SIMULADO</Badge>
      </div>
      <p className="text-sm leading-normal text-text-2">
        Nenhum SMS chega ao telemóvel. O código de acesso que o agricultor pede
        na app aparece aqui em poucos segundos e vale 10 minutos.
      </p>
      <Field id="sms-phone" label="Filtrar por telefone">
        <Input
          id="sms-phone"
          inputMode="numeric"
          placeholder="Ex.: 923 000 111"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
      </Field>

      {sms.isLoading ? (
        <div className="flex flex-col gap-2" aria-label="A carregar">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-14 animate-pulse rounded-control bg-bg motion-reduce:animate-none"
            />
          ))}
        </div>
      ) : sms.isError ? (
        <Alert tone="err">Não foi possível ler os SMS. Tente de novo.</Alert>
      ) : list.length === 0 ? (
        <p className="rounded-control bg-bg px-4 py-6 text-center text-small text-text-2">
          {digits
            ? "Nenhum SMS para este número."
            : "Ainda não foi enviado nenhum SMS."}
        </p>
      ) : (
        <ul
          className="flex max-h-[420px] flex-col gap-2 overflow-y-auto"
          aria-live="polite"
        >
          {list.map((m) => (
            <SmsRow key={m.id} m={m} />
          ))}
        </ul>
      )}
    </Card>
  );
}

function SmsRow({ m }: { m: DemoSms }) {
  return (
    <li className="flex flex-wrap items-center gap-3 rounded-control border border-border px-3.5 py-2.5">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="tabular flex flex-wrap items-center gap-2 text-sm">
          <strong>{spacedPhone(m.phone)}</strong>
          <Badge tone={m.kind === "OTP" ? "info" : "gray"}>
            {m.kind === "OTP" ? (
              <KeyRound aria-hidden />
            ) : (
              <MessageSquare aria-hidden />
            )}{" "}
            {kindLabel(m.kind)}
          </Badge>
          <span className="text-caption text-text-2">
            {formatDateTime(m.createdAt)}
          </span>
        </p>
        {m.kind !== "OTP" ? (
          <p className="truncate text-small text-text-2">{m.text}</p>
        ) : null}
      </div>
      {m.code ? (
        <p
          className="tabular font-display text-[22px] font-extrabold tracking-[0.15em] text-primary"
          aria-label={`Código ${m.code}`}
        >
          {m.code}
        </p>
      ) : null}
    </li>
  );
}
