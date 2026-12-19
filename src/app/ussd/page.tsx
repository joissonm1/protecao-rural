import { UssdScreen } from "@/features/ussd/ussd-screen";

export const metadata = { title: "Menu USSD *123#" };

/** Simulador USSD (skill §6, design/screens/USSD-Simulador.dc.html). Público. */
export default function Page() {
  return <UssdScreen />;
}
