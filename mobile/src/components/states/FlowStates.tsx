import { router } from "expo-router";
import { CalendarX, Hourglass, ShieldCheck } from "lucide-react-native";
import type { ActiveProduct } from "@shared/types";
import { StateView } from "@/components/ui";
import { addYears, formatDateWat, formatDayMonth, monthName } from "@/lib/dates";

/** C-Estados "Janela fechada" (RN-04). Datas do produto activo. */
export function WindowClosedState({ product }: { product?: ActiveProduct }) {
  const close = product ? formatDayMonth(product.subscriptionClose) : null;
  const next = product ? addYears(product.subscriptionOpen, 1) : null;
  return (
    <StateView
      icon={CalendarX}
      tone="warn"
      title={close ? `As adesões fecharam a ${close}` : "As adesões estão fechadas"}
      text={`Para ser justo com todos, só se pode aderir antes da época das chuvas.${next ? ` A próxima campanha abre a ${formatDateWat(next)}.` : ""}`}
      primary={{ label: next ? `Avisar-me em ${monthName(next)}` : "Voltar", onPress: () => router.navigate("/avisos") }}
    />
  );
}

/** C-Estados "Apólice duplicada" (RN-05). */
export function DuplicatePolicyState({ policyId }: { policyId?: string }) {
  return (
    <StateView
      icon={ShieldCheck}
      tone="info"
      title="Esta lavra já está protegida"
      text={policyId ? `Já existe a apólice ${policyId} para esta lavra nesta campanha.` : "Já existe uma apólice para esta lavra nesta campanha."}
      primary={{ label: "Ver a apólice", onPress: () => router.navigate("/apolice") }}
    />
  );
}

/** C-Estados "Simulação expirada" (RN-13). */
export function QuoteExpiredState() {
  return (
    <StateView
      icon={Hourglass}
      tone="warn"
      title="Esta simulação expirou"
      text="As simulações valem 7 dias. Faça uma nova: demora 1 minuto."
      primary={{ label: "Simular de novo", onPress: () => router.replace("/inicio/simular") }}
    />
  );
}
