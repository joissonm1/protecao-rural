"use client";
import { useRouter } from "next/navigation";
import { Download, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button-custom";
import { downloadReceipt, handOffReceipt } from "@/lib/receipt";
import { cn } from "@/lib/utils";
import type { VerificationReceipt } from "@/types";

/**
 * Recibo verificável (RN-96): «Verificar recibo» abre /verificar já com o recibo (pela sessão do separador,
 * nunca no endereço); «Descarregar recibo» guarda o ficheiro .json para verificar mais tarde ou partilhar.
 * `size="client"`: áreas de toque de 48 px (ecrãs do agricultor).
 */
export function ReceiptActions({
  receipt,
  size = "portal",
  className,
}: {
  receipt: VerificationReceipt;
  size?: "portal" | "client";
  className?: string;
}) {
  const router = useRouter();
  const btn = size === "client" ? "min-h-12" : undefined;
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        className={btn}
        onClick={() => {
          handOffReceipt(receipt);
          router.push("/verificar");
        }}
      >
        <ShieldCheck aria-hidden /> Verificar recibo
      </Button>
      <Button type="button" variant="tertiary" size="sm" className={btn} onClick={() => downloadReceipt(receipt)}>
        <Download aria-hidden /> Descarregar recibo
      </Button>
    </div>
  );
}
