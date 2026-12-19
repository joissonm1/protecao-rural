import { Stack, router } from "expo-router";
import { MapPinOff } from "@/components/icons";
import { ErrorState } from "@/components/ui";

/** Rota que não existe (ligação antiga ou notificação para um ecrã que já não há): volta ao Início sem ecrã vermelho. */
export default function NotFound() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ErrorState
        icon={MapPinOff}
        title="Esta página não existe"
        text="A ligação pode estar desactualizada. Volte ao Início para continuar."
        primary={{ label: "Voltar ao Início", onPress: () => router.replace("/") }}
      />
    </>
  );
}
