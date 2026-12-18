import { useState, type ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ChevronDown, ChevronUp } from "lucide-react-native";
import { useT } from "@/i18n";
import { colors, fonts, radius } from "@/theme";

/**
 * «Ver mais» (decisão 144): esconde o que o agricultor raramente precisa (números de referência, fontes,
 * datas exactas), sem o apagar. Fechado por omissão.
 */
export function SeeMore({ children }: { children: ReactNode }) {
  const { t } = useT();
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={() => setOpen((v) => !v)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        style={({ pressed }) => [styles.btn, pressed && { backgroundColor: colors.surfaceMuted }]}
      >
        <Text style={styles.btnText}>{open ? t("common.seeLess") : t("common.seeMore")}</Text>
        {open ? <ChevronUp size={20} color={colors.primary} strokeWidth={1.75} /> : <ChevronDown size={20} color={colors.primary} strokeWidth={1.75} />}
      </Pressable>
      {open ? <View style={styles.body}>{children}</View> : null}
    </View>
  );
}

/** Uma linha «nome · valor» dentro do «Ver mais». */
export function SeeMoreRow({ k, v }: { k: string; v: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.k}>{k}</Text>
      <Text style={styles.v} selectable>
        {v}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { borderRadius: radius.card, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, overflow: "hidden" },
  btn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, minHeight: 52 },
  btnText: { fontFamily: fonts.bodySemibold, fontSize: 16, color: colors.primary },
  body: { paddingHorizontal: 16, paddingBottom: 16, gap: 12 },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 12, paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: colors.borderSubtle },
  k: { fontFamily: fonts.body, fontSize: 14, color: colors.text2 },
  v: { flexShrink: 1, textAlign: "right", fontFamily: fonts.bodySemibold, fontSize: 14, color: colors.text, fontVariant: ["tabular-nums"] },
});
