import { forwardRef, useState } from "react";
import { StyleSheet, Text, TextInput, View, type TextInputInstance, type TextInputProps } from "react-native";
import { CircleAlert } from "@/components/icons";
import { colors, fonts, radius } from "@/theme";

type Props = TextInputProps & {
  label: string;
  /** Ajuda por baixo do campo. */
  help?: string;
  /** Erro: frase que diz como corrigir. Mostrado com ícone. */
  error?: string | null;
  /** Prefixo fixo à esquerda (ex.: "+244"). */
  prefix?: string;
};

/** Campo com label sempre visível, ajuda e erro com ícone (skill §9). */
export const TextField = forwardRef<TextInputInstance, Props>(function TextField(
  { label, help, error, prefix, style, onFocus, onBlur, ...rest },
  ref,
) {
  const [focused, setFocused] = useState(false);
  const hasError = Boolean(error);
  const hint = [error, help].filter(Boolean).join(". ");

  return (
    <View style={styles.wrap}>
      <Text style={styles.label} nativeID={`${label}-label`}>
        {label}
      </Text>
      <View style={styles.row}>
        {prefix ? (
          <View style={[styles.input, styles.prefix]} accessible={false}>
            <Text style={styles.prefixText}>{prefix}</Text>
          </View>
        ) : null}
        <TextInput
          ref={ref}
          accessibilityLabel={prefix ? `${label}, ${prefix}` : label}
          accessibilityHint={hint || undefined}
          aria-invalid={hasError}
          placeholderTextColor={colors.text3}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[
            styles.input,
            styles.flex,
            focused && styles.focused,
            hasError && styles.error,
            style,
          ]}
          maxFontSizeMultiplier={1.4}
          {...rest}
        />
      </View>
      {hasError ? (
        <View style={styles.msgRow} accessibilityLiveRegion="polite">
          <CircleAlert size={16} color={colors.error} strokeWidth={1.75} style={styles.msgIcon} />
          <Text style={[styles.msg, { color: colors.error }]}>{error}</Text>
        </View>
      ) : help ? (
        <Text style={styles.help}>{help}</Text>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  label: { fontFamily: fonts.bodySemibold, fontSize: 14, lineHeight: 20, color: colors.text },
  row: { flexDirection: "row", gap: 8 },
  input: {
    minHeight: 56,
    borderWidth: 1.5,
    borderColor: colors.text3,
    borderRadius: radius.pill,
    paddingHorizontal: 20,
    fontFamily: fonts.body,
    fontSize: 17,
    color: colors.text,
    backgroundColor: colors.surface,
  },
  flex: { flex: 1 },
  prefix: { width: 88, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg, paddingHorizontal: 0 },
  prefixText: { fontFamily: fonts.bodySemibold, fontSize: 16, color: colors.text, fontVariant: ["tabular-nums"] },
  focused: { borderWidth: 3, borderColor: colors.primary },
  error: { borderWidth: 2, borderColor: colors.error },
  msgRow: { flexDirection: "row", gap: 6, alignItems: "flex-start" },
  msgIcon: { marginTop: 2 },
  msg: { flex: 1, fontFamily: fonts.body, fontSize: 14, lineHeight: 20 },
  help: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.text2 },
});
