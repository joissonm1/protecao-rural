import { Stack } from "expo-router";
import { colors, stackMotion } from "@/theme";

/**
 * Início → Simular → Condições → Emitida. A apólice emitida (C4b) sobe com fade, como um resultado,
 * e não se volta ao pagamento com o gesto de recuar.
 */
export default function SectionLayout() {
  return (
    <Stack screenOptions={{ ...stackMotion, contentStyle: { backgroundColor: colors.bg } }}>
      <Stack.Screen name="adesao/[quoteId]/emitida" options={{ animation: "fade_from_bottom", gestureEnabled: false }} />
    </Stack>
  );
}
