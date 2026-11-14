import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ChevronDown, ChevronUp } from "lucide-react-native";
import { humanMessage, isApiClientError } from "@/api";
import { colors, fonts } from "@/theme";
import { Alert, type AlertTone } from "./Alert";

/**
 * Erro da API para o agricultor: mensagem humana à vista; regra RN-xx e código só em "Detalhes"
 * (plano, regra 5).
 */
export function ApiErrorAlert({ error, tone = "error" }: { error: unknown; tone?: AlertTone }) {
  const [open, setOpen] = useState(false);
  const rule = isApiClientError(error) ? error.rule : undefined;
  const code = isApiClientError(error) ? error.code : undefined;
  return (
    <View style={styles.wrap}>
      <Alert tone={tone}>{humanMessage(error)}</Alert>
      {code ? (
        <View>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: open }}
            onPress={() => setOpen((o) => !o)}
            hitSlop={8}
            style={styles.toggle}
          >
            <Text style={styles.toggleText}>Detalhes</Text>
            {open ? <ChevronUp size={16} color={colors.text2} /> : <ChevronDown size={16} color={colors.text2} />}
          </Pressable>
          {open ? (
            <Text style={styles.detail} selectable>
              {rule ? `Regra ${rule} · ` : ""}
              {code}
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 4 },
  toggle: { flexDirection: "row", alignItems: "center", gap: 4, minHeight: 32, alignSelf: "flex-start" },
  toggleText: { fontFamily: fonts.bodySemibold, fontSize: 13, color: colors.text2 },
  detail: { fontFamily: fonts.mono, fontSize: 12, color: colors.text2 },
});
