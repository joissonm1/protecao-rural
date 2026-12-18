import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import * as Speech from "expo-speech";
import { useIsFocused } from "expo-router";
import { SpeakerHigh, X } from "@/components/icons";
import { useT } from "@/i18n";
import { colors, fonts, radius } from "@/theme";

/**
 * «Ouvir» (decisão 146): lê em voz alta o resumo do ecrã com a voz do próprio telemóvel, para quem lê com
 * dificuldade. Só em português (as vozes do sistema não falam oshikwanyama nem umbundu: aí o botão não aparece).
 * O texto vem do ecrã, que o monta com os valores da API; nada é previsto aqui (regra 3).
 * `tone="onDark"` para cabeçalhos verdes.
 */
export function ListenButton({ text, tone = "onLight" }: { text: string; tone?: "onLight" | "onDark" }) {
  const { lang, bi } = useT();
  const focused = useIsFocused();
  const [speaking, setSpeaking] = useState(false);

  // Cala-se ao sair do ecrã.
  useEffect(() => {
    if (!focused) void Speech.stop();
  }, [focused]);
  useEffect(() => () => void Speech.stop(), []);

  if (lang !== "pt") return null;
  const dark = tone === "onDark";
  const Icon = speaking ? X : SpeakerHigh;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={speaking ? "Parar de ler" : "Ouvir este resumo"}
      onPress={() => {
        if (speaking) {
          void Speech.stop();
          setSpeaking(false);
          return;
        }
        setSpeaking(true);
        Speech.speak(text, {
          language: "pt-PT",
          rate: 0.92,
          onDone: () => setSpeaking(false),
          onStopped: () => setSpeaking(false),
          onError: () => setSpeaking(false),
        });
      }}
      style={({ pressed }) => [styles.btn, dark ? styles.dark : styles.light, pressed && { transform: [{ scale: 0.97 }] }]}
    >
      <Icon size={20} color={colors.sand} weight="fill" />
      <Text style={[styles.label, { color: colors.sand }]}>{bi(speaking ? "common.stop" : "common.listen").main}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { flexDirection: "row", alignItems: "center", gap: 8, height: 48, paddingHorizontal: 18, borderRadius: radius.pill, alignSelf: "flex-start" },
  light: { backgroundColor: colors.primary },
  dark: { backgroundColor: "rgba(246,241,231,0.14)" },
  label: { fontFamily: fonts.bodyBold, fontSize: 15 },
});
