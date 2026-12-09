import type { Metadata } from "next";
import { VerifyScreen } from "@/features/verificar/verify-screen";

export const metadata: Metadata = {
  title: "Verificar um recibo",
  description: "Confirme que um pagamento do seguro está certo e que o recibo não foi alterado. Sem conta.",
};

/** /verificar · Recibo verificável (RN-96). Pública: fora do middleware de perfis. */
export default function VerificarPage() {
  return <VerifyScreen />;
}
