import { UssdScreen } from "@/features/ussd/ussd-screen";

export const metadata = { title: "Simulador USSD" };

/** Simulador USSD (skill §6, design/screens/USSD-Simulador.dc.html). Público. */
export default function Page() {
  return <UssdScreen />;
}
