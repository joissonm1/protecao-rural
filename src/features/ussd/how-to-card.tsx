"use client";
import { Clock } from "lucide-react";
import type { ClientDemoPhase } from "@/types";
import { useClientClock, useSetClientClock } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { USSD_SERVICE_CODE } from "./ussd-model";

const PATHS: { keys: string; what: string }[] = [
  { keys: "1", what: "Simular: escolher o capital" },
  { keys: "1*2", what: "Simular 100 000 Kz: prémio e parte a pagar" },
  { keys: "2", what: "Aderir: confirmar lavra, capital e valor" },
  { keys: "2*1", what: "Aderir e pagar: chega SMS com a apólice" },
  { keys: "3", what: "Minha apólice: estado, limite, chuva até hoje" },
  { keys: "4", what: "Pagamentos: estado da indemnização" },
  { keys: "0", what: "Sair" },
];

/** Com o gateway da NOSSA (decisão 172) os menus vêm dele; aqui só se descreve o percurso. */
const GATEWAY = process.env.NEXT_PUBLIC_USSD_GATEWAY === "enabled";
const GATEWAY_PATHS: { keys: string; what: string }[] = [
  { keys: "1", what: "Solicitar apólice: escreva o n.º do BI ou NIF" },
  { keys: "…", what: "Confirme o telemóvel de contacto e os dados encontrados" },
  { keys: "", what: "No fim recebe um SMS e a NOSSA contacta-o" },
];

const PHASES: { phase: ClientDemoPhase; label: string }[] = [
  { phase: "ADESAO", label: "Adesão aberta" },
  { phase: "EPOCA", label: "Época" },
  { phase: "RESULTADO", label: "Resultado" },
];

/** Percursos do menu (skill §6) e fase do relógio da demonstração do cliente (decisão 38). */
export function HowToCard() {
  return GATEWAY ? <GatewayHowTo /> : <BackendHowTo />;
}

function GatewayHowTo() {
  return (
    <section aria-labelledby="howto-title" className="flex flex-col gap-3 rounded-[24px] bg-surface-muted p-[18px]">
      <h2 id="howto-title" className="text-base font-bold">
        Como testar
      </h2>
      <p className="text-small text-text-2">
        Marque <strong className="font-mono">{USSD_SERVICE_CODE}</strong>, prima Ligar e responda a cada pergunta. O BI ou NIF pode levar
        letras.
      </p>
      <ul className="flex flex-col gap-1.5">
        {GATEWAY_PATHS.map((p) => (
          <li key={p.what} className="flex gap-3 text-small">
            <span className="w-10 shrink-0 font-mono font-semibold text-primary">{p.keys}</span>
            <span>{p.what}</span>
          </li>
        ))}
      </ul>
      <p className="text-small text-text-2">Este pedido é real: consulta os dados do documento e envia um SMS. Use dados de teste autorizados.</p>
    </section>
  );
}

function BackendHowTo() {
  const clock = useClientClock();
  const setClock = useSetClientClock();
  const current = clock.data?.phase;

  return (
    <section aria-labelledby="howto-title" className="flex flex-col gap-3 rounded-[24px] bg-surface-muted p-[18px]">
      <h2 id="howto-title" className="text-base font-bold">
        Como testar
      </h2>
      <p className="text-small text-text-2">
        Marque <strong className="font-mono">{USSD_SERVICE_CODE}</strong>, prima Ligar e responda com um número de cada vez.
      </p>
      <ul className="flex flex-col gap-1.5">
        {PATHS.map((p) => (
          <li key={p.keys} className="flex gap-3 text-small">
            <span className="w-10 shrink-0 font-mono font-semibold text-primary">{p.keys}</span>
            <span>{p.what}</span>
          </li>
        ))}
      </ul>
      <p className="text-small text-text-2">
        Aderir (2) precisa de conta e lavra registadas na app ou no site. Um número a terminar em 000 simula uma carteira sem saldo.
      </p>

      <div className="flex flex-col gap-2 border-t border-border-subtle pt-3">
        <h3 id="phase-title" className="flex items-center gap-2 text-small font-bold">
          <Clock className="size-4 text-primary" aria-hidden />
          Fase da campanha
        </h3>
        <p className="text-small text-text-2">
          As respostas dependem da fase do relógio: na Adesão aberta pode aderir; na Época vê a chuva até hoje; no Resultado vê a
          indemnização.
        </p>
        <div role="group" aria-labelledby="phase-title" className="flex flex-wrap gap-2">
          {PHASES.map((p) => {
            const active = current === p.phase;
            return (
              <button
                key={p.phase}
                type="button"
                aria-pressed={active}
                disabled={setClock.isPending || clock.isPending}
                onClick={() => setClock.mutate({ phase: p.phase })}
                className={cn(
                  "min-h-12 cursor-pointer rounded-control border px-4 text-sm font-semibold transition-colors disabled:cursor-wait",
                  active ? "border-primary bg-primary text-white" : "border-primary bg-surface text-primary hover:bg-primary-tint",
                )}
              >
                {p.label}
              </button>
            );
          })}
        </div>
        <p className="text-caption text-text-2" aria-live="polite">
          {clock.data ? (
            <>
              Data: <span className="tabular">{formatDate(clock.data.now)}</span>
            </>
          ) : clock.isError ? (
            "Não foi possível ler o relógio da demonstração."
          ) : (
            "A ler o relógio…"
          )}
        </p>
      </div>
    </section>
  );
}
