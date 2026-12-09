import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { humanMessage, useSession, useUpdateProfile } from "@/api";
import { Button, ScreenHeader, TextField } from "@/components/ui";
import { colors, contentColumn, fonts } from "@/theme";

/** Corrigir o nome (decisão 138). O backend guarda o antigo e o novo no registo de auditoria. */
export default function Nome() {
  const session = useSession();
  const [name, setName] = useState(session?.farmer.name ?? "");
  const [error, setError] = useState<string | null>(null);
  const save = useUpdateProfile();

  async function submit() {
    const clean = name.trim().replace(/\s+/g, " ");
    if (clean.length < 2) return setError("Escreva o seu nome completo.");
    setError(null);
    try {
      await save.mutateAsync({ name: clean });
      router.back();
    } catch (e) {
      setError(humanMessage(e));
    }
  }

  return (
    <View style={styles.root}>
      <ScreenHeader title="O seu nome" back />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={[styles.body, contentColumn]} keyboardShouldPersistTaps="handled">
          <Text style={styles.text}>É o nome que aparece na sua apólice. Corrija-o se estiver mal escrito.</Text>
          <TextField
            label="Nome completo"
            value={name}
            onChangeText={setName}
            autoComplete="name"
            textContentType="name"
            autoCapitalize="words"
            maxLength={80}
            returnKeyType="done"
            onSubmitEditing={submit}
            error={error}
          />
          <Button label="Guardar" loadingLabel="A guardar…" loading={save.isPending} onPress={submit} />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  body: { padding: 16, gap: 20 },
  text: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: colors.text2 },
});
