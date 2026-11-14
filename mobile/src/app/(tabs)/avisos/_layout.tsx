import { Stack } from "expo-router";
import { colors, stackMotion } from "@/theme";

export default function SectionLayout() {
  return <Stack screenOptions={{ ...stackMotion, contentStyle: { backgroundColor: colors.bg } }} />;
}
