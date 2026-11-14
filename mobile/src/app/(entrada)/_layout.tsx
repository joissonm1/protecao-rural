import { Stack } from "expo-router";
import { colors, stackMotion } from "@/theme";

/** Pilha de entrada (skill §6): Entrar → Código → Lavra, a deslizar da direita. */
export default function EntradaLayout() {
  return <Stack screenOptions={{ ...stackMotion, contentStyle: { backgroundColor: colors.bg } }} />;
}
