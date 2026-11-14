import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react-native";
import { colors, fonts, radius } from "@/theme";

export type AlertTone = "info" | "warn" | "error" | "success";

const tones = {
  info: { bg: colors.infoBg, fg: colors.infoFg, icon: Info },
  warn: { bg: colors.warningBg, fg: colors.warningFg, icon: TriangleAlert },
  error: { bg: colors.errorBg, fg: colors.errorFg, icon: CircleAlert },
  success: { bg: colors.successBg, fg: colors.successFg, icon: CircleCheck },
} as const;

/** Alerta inline (skill §9). Ícone + texto; `icon` substitui o ícone do tom (ex.: cadeado no C1). */
export function Alert({
  tone = "info",
  title,
  children,
  icon,
}: {
  tone?: AlertTone;
  title?: string;
  children: ReactNode;
  icon?: ReactNode;
}) {
  const t = tones[tone];
  const Icon = t.icon;
  return (
    <View
      style={[styles.box, { backgroundColor: t.bg }]}
      accessibilityRole={tone === "error" ? "alert" : undefined}
      accessible
    >
      <View style={styles.icon}>{icon ?? <Icon size={20} color={t.fg} strokeWidth={1.75} />}</View>
      <Text style={[styles.text, { color: t.fg }]}>
        {title ? <Text style={styles.title}>{title} </Text> : null}
        {children}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: "row", gap: 12, alignItems: "flex-start", paddingVertical: 14, paddingHorizontal: 16, borderRadius: radius.card },
  icon: { marginTop: 1 },
  text: { flex: 1, fontFamily: fonts.body, fontSize: 15, lineHeight: 22 },
  title: { fontFamily: fonts.bodyBold },
});
