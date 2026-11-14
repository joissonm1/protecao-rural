import { Stack } from "expo-router";
import { colors } from "@/theme";

/** Pilha de entrada (skill §6): Entrar → Código → Lavra. */
export default function EntradaLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />;
}
