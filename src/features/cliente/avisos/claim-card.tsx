"use client";
import Link from "next/link";
import type { ClientPolicy, PaymentStatus } from "@/types";
import { usePolicyClaims } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/shared/status-badge";
import { cn } from "@/lib/utils";
import { KzAmount, seasonOf } from "../shared";

const STEPS: PaymentStatus[] = ["PENDENTE", "ENVIADO", "CONFIRMADO"];
const LABEL: Record<PaymentStatus, string> = { PENDENTE: "Pendente", ENVIADO: "Enviado", CONFIRMADO: "Confirmado", FALHADO: "Falhado" };

/** Cartão "Indemnização" do C7 para uma apólice: valor, chuva, estado do pagamento e referência. Só depois da avaliação. */
export function ClaimCard({ policy }: { policy: ClientPolicy }) {
  const claims = usePolicyClaims(policy.id);
  const c = claims.data?.[0];
  if (!c || c.rainMm === null) return null;
  const season = seasonOf(policy.windowStart);
  const rain = Math.round(c.rainMm);

  if (!c.amount) {
    return (
      <section aria-label="Indemnização" className="flex flex-col gap-2.5 rounded-2xl border border-border bg-surface p-[18px]">
        <div className="flex items-center justify-between gap-2">
          <span className="label-caps">Indemnização {season}</span>
          <StatusBadge kind="claim" status={c.status} />
        </div>
        <p className="text-base">Choveu {rain} mm, acima do limite. Não há pagamento.</p>
        <Link href={`/reclamacao?apolice=${encodeURIComponent(policy.id)}`} className="inline-flex min-h-12 items-center text-sm font-semibold">
          Perdi a colheita e não recebi
        </Link>
      </section>
    );
  }

  const pay = c.payment;
  const at = pay ? STEPS.indexOf(pay.status) : -1;
  return (
    <section aria-label="Indemnização" className="flex flex-col gap-2.5 rounded-2xl border-2 border-success bg-surface p-[18px]">
      <div className="flex items-center justify-between gap-2">
        <span className="label-caps">Indemnização {season}</span>
        {pay ? <StatusBadge kind="payment" status={pay.status} /> : <StatusBadge kind="claim" status={c.status} />}
      </div>
      <KzAmount value={c.amount} className="text-success" />
      <p className="text-sm">
        Choveu <strong className="tabular">{rain} mm</strong>, abaixo do limite de {policy.triggerMm} mm.
      </p>
      {pay ? (
        <ol aria-label="Estado do pagamento" className="flex flex-wrap items-center gap-1.5 text-caption">
          {pay.status === "FALHADO" ? (
            <li>
              <StatusBadge kind="payment" status="FALHADO" />
            </li>
          ) : (
            STEPS.map((s, i) => (
              <li key={s} className="flex items-center gap-1.5" aria-current={i === at ? "step" : undefined}>
                {i > 0 ? <span aria-hidden className="text-text-2">→</span> : null}
                {i === at ? (
                  <StatusBadge kind="payment" status={s} />
                ) : (
                  <Badge tone={i < at ? "ok" : "gray"} className={cn("h-[22px]", i > at && "opacity-70")}>
                    {LABEL[s]}
                  </Badge>
                )}
              </li>
            ))
          )}
        </ol>
      ) : null}
      {pay ? (
        <p className="text-caption text-text-2 tabular">
          Unitel Money{pay.reference ? ` · Ref. ${pay.reference}` : ""}
          {pay.at ? ` · ${formatDate(pay.at)}` : ""}
        </p>
      ) : null}
    </section>
  );
}
