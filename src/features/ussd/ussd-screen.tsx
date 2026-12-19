"use client";
import { useState } from "react";
import { MOCKING_ENABLED } from "@/lib/api/config";
import { BACKEND_DEMO_PHONE, DEMO_CLIENT_PHONE } from "@/lib/cliente-constants";
import { HowToCard } from "./how-to-card";
import { PhonePicker } from "./phone-picker";
import { SmsInbox } from "./sms-inbox";
import { UssdPhone } from "./ussd-phone";

const SEED_PHONE = MOCKING_ENABLED ? DEMO_CLIENT_PHONE : BACKEND_DEMO_PHONE;

/** Simulador USSD (/ussd): telefone simples à esquerda, SMS recebidos e instruções ao lado (empilha em ecrãs estreitos). */
export function UssdScreen() {
  const [phone, setPhone] = useState(SEED_PHONE);

  return (
    <div className="mx-auto flex w-full max-w-portal flex-wrap items-start justify-center gap-8 px-4 py-6 sm:px-8 sm:py-8">
      <div className="flex w-full max-w-[360px] flex-col gap-4">
        {/* key: mudar de número termina a sessão em curso */}
        <UssdPhone key={phone} phone={phone} />
      </div>

      <div className="flex w-full max-w-[560px] min-w-0 flex-[1_1_420px] flex-col gap-4">
        <div>
          <span className="label-caps">Canal USSD / SMS</span>
          <h1 className="mt-1.5 font-display text-page-title font-extrabold">Para quem não tem smartphone</h1>
          <p className="mt-2 text-body leading-[1.55] text-text-2">
            O mesmo seguro, pela mesma API, num telefone simples. Cada ecrã cabe em 160 caracteres, sem acentos; a sessão expira em 180
            segundos.
          </p>
        </div>
        <PhonePicker phone={phone} seedPhone={SEED_PHONE} onChange={setPhone} />
        <SmsInbox phone={phone} />
        <HowToCard />
      </div>
    </div>
  );
}
