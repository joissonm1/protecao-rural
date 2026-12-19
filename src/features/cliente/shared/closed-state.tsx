"use client";
import { useState } from "react";
import { CalendarX } from "lucide-react";
import type { ActiveProduct } from "@/types";
import { formatDate } from "@/lib/format";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button-custom";
import { ddmm, monthName, plusOneYear } from "./format";
import { StateScreen } from "./state-screen";

/** C-Estados "Janela fechada" (RN-04). Datas da campanha do produto; a próxima abre um ano depois. */
export function ClosedState({ product }: { product: Pick<ActiveProduct, "subscriptionOpen" | "subscriptionClose"> }) {
  const [asked, setAsked] = useState(false);
  const nextOpen = plusOneYear(product.subscriptionOpen);
  return (
    <StateScreen
      icon={CalendarX}
      tone="warn"
      title={`As adesões fecharam a ${ddmm(product.subscriptionClose)}`}
      actions={
        <>
          <Button className="w-full" onClick={() => setAsked(true)} aria-pressed={asked}>
            Avisar-me em {monthName(nextOpen)}
          </Button>
          <div aria-live="polite">{asked ? <Alert tone="ok">Pedido guardado. Avisamos por SMS quando a campanha abrir.</Alert> : null}</div>
        </>
      }
    >
      <p>
        Para ser justo com todos, só se pode aderir antes da época das chuvas. A próxima campanha abre a {formatDate(nextOpen)}.
      </p>
    </StateScreen>
  );
}
