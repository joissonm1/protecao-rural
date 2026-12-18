import { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { Check, Languages } from "lucide-react-native";
import { LANGS, setLanguage, useT } from "@/i18n";
import { colors, fonts, radius } from "@/theme";

/**
 * Escolha da língua (decisão 142). `onPhoto`: pastilha escura por cima de fotografias; `onLight`: sobre areia.
 * As línguas locais mostram «Tradução por rever» até um falante validar.
 */
export function LanguagePicker({ tone = "onLight" }: { tone?: "onPhoto" | "onLight" }) {
  const { lang, t } = useT();
  const [open, setOpen] = useState(false);
  const current = LANGS.find((l) => l.id === lang) ?? LANGS[0];
  const dark = tone === "onPhoto";

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`${t("lang.choose")}: ${current.label}`}
        style={({ pressed }) => [styles.chip, dark ? styles.chipDark : styles.chipLight, pressed && { opacity: 0.85 }]}
      >
        <Languages size={18} color={dark ? colors.surface : colors.primary} strokeWidth={1.75} />
        <Text style={[styles.chipText, { color: dark ? colors.surface : colors.primary }]}>{current.id.toUpperCase()}</Text>
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.scrim} onPress={() => setOpen(false)} accessibilityLabel="Fechar">
          <View style={styles.sheet} accessibilityViewIsModal>
            <Text style={styles.sheetTitle}>{t("lang.choose")}</Text>
            {LANGS.map((l) => {
              const on = l.id === lang;
              return (
                <Pressable
                  key={l.id}
                  onPress={() => {
                    void setLanguage(l.id);
                    setOpen(false);
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  style={({ pressed }) => [styles.option, on && styles.optionOn, pressed && { backgroundColor: colors.primaryTint }]}
                >
                  <View style={styles.flex}>
                    <Text style={styles.optionText}>{l.native}</Text>
                    {!l.reviewed ? <Text style={styles.optionNote}>Tradução por rever</Text> : null}
                  </View>
                  {on ? <Check size={22} color={colors.primary} strokeWidth={2} /> : null}
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  chip: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: 40, paddingHorizontal: 12, borderRadius: radius.chip },
  chipDark: { backgroundColor: colors.primaryDeep },
  chipLight: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  chipText: { fontFamily: fonts.bodySemibold, fontSize: 14 },
  scrim: { flex: 1, backgroundColor: "rgba(11,32,18,0.55)", justifyContent: "flex-end" },
  sheet: { backgroundColor: colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 36, gap: 6 },
  sheetTitle: { fontFamily: fonts.displayBold, fontSize: 22, color: colors.text, marginBottom: 8 },
  option: { flexDirection: "row", alignItems: "center", minHeight: 56, paddingHorizontal: 14, borderRadius: 12 },
  optionOn: { backgroundColor: colors.primaryTint },
  optionText: { fontFamily: fonts.bodySemibold, fontSize: 17, color: colors.text },
  optionNote: { fontFamily: fonts.body, fontSize: 13, color: colors.warningFg, marginTop: 2 },
  flex: { flex: 1 },
});
